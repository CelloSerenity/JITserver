set -euo pipefail

if [[ -n "$PAGES_BRANCH" ]]; then
    current_ref=$(git ls-remote --heads origin "refs/heads/$PAGES_BRANCH")
    if [[ "${current_ref%%$'\t'*}" != "$PAGES_REVISION" ]]; then
        echo "Skipping a build that is no longer the branch tip."
        exit 0
    fi
fi

temp=$(mktemp -d "$RUNNER_TEMP/jitserver-pages.XXXXXX")
snapshot="$temp/snapshot"
site="$temp/site"
build="$temp/build"
mkdir -p "$snapshot/branches" "$site"
for attempt in {1..7}; do
    if gh run download "$PAGES_RUN_ID" --repo "$GITHUB_REPOSITORY" --name "$PAGES_ARTIFACT" --dir "$build"; then
        break
    fi
    if [[ "$attempt" == 7 ]]; then
        echo "Could not download the web artifact for this run." >&2
        exit 1
    fi
    rm -rf -- "$build"
    sleep 10
done
test -s "$build/index.html"
if [[ -n "$(find "$build" -type l -print -quit)" ]]; then
    echo "The web artifact contains a symbolic link." >&2
    exit 1
fi

state_ref=refs/heads/pages-content
remote_state=$(git ls-remote --heads origin "$state_ref")
parent=
if [[ -n "$remote_state" ]]; then
    git fetch --no-tags origin "$state_ref"
    parent=$(git rev-parse FETCH_HEAD)
    git archive "$parent" | tar -xf - -C "$snapshot"
fi

if [[ -z "$PAGES_BRANCH" ]]; then
    destination="$snapshot/stable"
else
    if [[ ! -s "$snapshot/stable/index.html" ]]; then
        release_tag=$(gh release view --repo "$GITHUB_REPOSITORY" --json tagName --jq .tagName)
        release_run=$(gh run list --repo "$GITHUB_REPOSITORY" --workflow rust.yml --branch "$release_tag" \
            --event push --status success --limit 1 --json databaseId --jq '.[0].databaseId // empty')
        if [[ -z "$release_run" ]]; then
            echo "Publish a tagged release to initialize the Pages site." >&2
            exit 1
        fi
        gh run download "$release_run" --repo "$GITHUB_REPOSITORY" --name jitserver-web --dir "$snapshot/stable"
        live_url=$(gh api "repos/$GITHUB_REPOSITORY/pages" --jq .html_url)
        curl --fail --silent --show-error --location --retry 3 "${live_url%/}/" -o "$temp/live-index.html"
        if ! cmp -s "$temp/live-index.html" "$snapshot/stable/index.html"; then
            echo "The release artifact does not match the live site. Publish a tagged release to initialize Pages." >&2
            exit 1
        fi
    fi

    if [[ "$PAGES_BRANCH" == "$PAGES_DEFAULT_BRANCH" ]]; then
        slug=nightly
    else
        slug=${PAGES_BRANCH//\//\~}
        case "$slug" in
            nightly|build-*|index.html|favicon.ico|404.html) slug="~$slug" ;;
        esac
    fi
    destination="$snapshot/branches/$slug"
fi

rm -rf -- "$destination"
mv -- "$build" "$destination"
cp -a "$snapshot/stable/." "$site/"
cp -a "$snapshot/branches/." "$site/"

git_dir=$(git rev-parse --absolute-git-dir)
export GIT_INDEX_FILE="$temp/index"
git --git-dir="$git_dir" read-tree --empty
git -C "$snapshot" --git-dir="$git_dir" --work-tree="$snapshot" add --force --all
tree=$(git --git-dir="$git_dir" write-tree)
if [[ -n "$PAGES_BRANCH" ]]; then
    source_ref="Branch: $PAGES_BRANCH"
else
    source_ref="Tag: $GITHUB_REF_NAME"
fi
commit_body=$(printf '%s\nSource commit: %s' "$source_ref" "$PAGES_REVISION")
commit_args=("$tree" -m "chore: update Pages content" -m "$commit_body")
if [[ -n "$parent" ]]; then
    commit_args+=(-p "$parent")
fi
commit=$(git -c user.name='github-actions[bot]' \
    -c user.email='41898282+github-actions[bot]@users.noreply.github.com' commit-tree \
    "${commit_args[@]}")
git push origin "$commit:$state_ref"
printf 'path=%s\n' "$site" >> "$GITHUB_OUTPUT"
