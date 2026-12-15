/* @ts-self-types="./jitserver_web.d.ts" */
import { sendDeveloperDiskImageTss } from './snippets/idevice-89df75113c339964/inline0.js';
import { executeScript } from './snippets/jitserver-web-5bd741613fafe515/inline0.js';
import { downloadPairingFile } from './snippets/jitserver-web-5bd741613fafe515/inline1.js';
import { downloadDdiAsset } from './snippets/jitserver-web-5bd741613fafe515/inline2.js';


export class BrowserApp {
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        BrowserAppFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_browserapp_free(ptr, 0);
    }
    /**
     * @param {string} action
     * @param {string} value
     */
    dispatch(action, value) {
        let ptr0, len0, ptr1, len1;
        try {
            ptr0 = passStringToWasm0(action, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            len0 = WASM_VECTOR_LEN;
            ptr1 = passStringToWasm0(value, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            len1 = WASM_VECTOR_LEN;
        } catch (e) {
            if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 1, 1); }
            if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 1, 1); }
            throw e;
        }
        wasm.browserapp_dispatch(this.__wbg_ptr, ptr0, len0, ptr1, len1);
    }
    constructor() {
        const ret = wasm.browserapp_new();
        this.__wbg_ptr = ret;
        BrowserAppFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    /**
     * @returns {string}
     */
    snapshot() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.browserapp_snapshot(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
}
if (Symbol.dispose) BrowserApp.prototype[Symbol.dispose] = BrowserApp.prototype.free;
function __wbg_get_imports() {
    const import0 = {
        __proto__: null,
        __wbg___wbindgen_debug_string_f249a2a76caa9a55: function(arg0, arg1) {
            const ret = debugString(arg1);
            const ptr1 = passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len1 = WASM_VECTOR_LEN;
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 1, len1, true);
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 0, ptr1, true);
        },
        __wbg___wbindgen_is_function_741ff2bb612836f5: function(arg0) {
            const ret = typeof(arg0) === 'function';
            return ret;
        },
        __wbg___wbindgen_is_object_8b968c3ab8e96595: function(arg0) {
            const val = arg0;
            const ret = typeof(val) === 'object' && val !== null;
            return ret;
        },
        __wbg___wbindgen_is_string_fc456fee5d3317de: function(arg0) {
            const ret = typeof(arg0) === 'string';
            return ret;
        },
        __wbg___wbindgen_is_undefined_be5b34249ff1fc15: function(arg0) {
            const ret = arg0 === undefined;
            return ret;
        },
        __wbg___wbindgen_number_get_934b640d0889af78: function(arg0, arg1) {
            const obj = arg1;
            const ret = typeof(obj) === 'number' ? obj : undefined;
            getDataViewMemory0().setFloat64((arg0 >>> 0) + 8 * 1, isLikeNone(ret) ? 0 : ret, true);
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 0, !isLikeNone(ret), true);
        },
        __wbg___wbindgen_string_get_7ce8eee7fd327545: function(arg0, arg1) {
            const obj = arg1;
            const ret = typeof(obj) === 'string' ? obj : undefined;
            var ptr1 = isLikeNone(ret) ? 0 : passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            var len1 = WASM_VECTOR_LEN;
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 1, len1, true);
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 0, ptr1, true);
        },
        __wbg___wbindgen_throw_4c88d8bf264fd984: function(arg0, arg1) {
            throw new Error(getStringFromWasm0(arg0, arg1));
        },
        __wbg__wbg_cb_unref_09736879a3f67559: function(arg0) {
            arg0._wbg_cb_unref();
        },
        __wbg_alternates_f55bc56074ab018b: function(arg0) {
            const ret = arg0.alternates;
            return ret;
        },
        __wbg_buffer_297cd789e9811340: function(arg0) {
            const ret = arg0.buffer;
            return ret;
        },
        __wbg_bytesWritten_8766624fee4f0ecd: function(arg0) {
            const ret = arg0.bytesWritten;
            return ret;
        },
        __wbg_call_a410eb4b59ed5965: function() { return handleError(function (arg0, arg1, arg2) {
            const ret = arg0.call(arg1, arg2);
            return ret;
        }, arguments); },
        __wbg_claimInterface_08a5ab645b31305c: function(arg0, arg1) {
            const ret = arg0.claimInterface(arg1);
            return ret;
        },
        __wbg_claimed_a114d76733a700f3: function(arg0) {
            const ret = arg0.claimed;
            return ret;
        },
        __wbg_clearTimeout_113b1cde814ec762: function(arg0) {
            const ret = clearTimeout(arg0);
            return ret;
        },
        __wbg_clearTimeout_f29a2cf159308e30: function(arg0, arg1) {
            arg0.clearTimeout(arg1);
        },
        __wbg_close_2c13bd0aeef96c60: function(arg0) {
            const ret = arg0.close();
            return ret;
        },
        __wbg_configurationValue_5e55eb512d0b4709: function(arg0) {
            const ret = arg0.configurationValue;
            return ret;
        },
        __wbg_configuration_f99a2203492f4340: function(arg0) {
            const ret = arg0.configuration;
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_configurations_24b1225aa35885bd: function(arg0) {
            const ret = arg0.configurations;
            return ret;
        },
        __wbg_controlTransferIn_de7110c71c918dc0: function(arg0, arg1, arg2) {
            const ret = arg0.controlTransferIn(arg1, arg2);
            return ret;
        },
        __wbg_crypto_23f565a907d30078: function(arg0) {
            const ret = arg0.crypto;
            return ret;
        },
        __wbg_data_c68221e8cb9b34ec: function(arg0) {
            const ret = arg0.data;
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_deviceClass_6035a5c0d9672b9d: function(arg0) {
            const ret = arg0.deviceClass;
            return ret;
        },
        __wbg_deviceProtocol_a60ea3ffc289fd29: function(arg0) {
            const ret = arg0.deviceProtocol;
            return ret;
        },
        __wbg_deviceSubclass_cfd9e86bd092bc90: function(arg0) {
            const ret = arg0.deviceSubclass;
            return ret;
        },
        __wbg_deviceVersionMajor_224d92d2c357b1c8: function(arg0) {
            const ret = arg0.deviceVersionMajor;
            return ret;
        },
        __wbg_deviceVersionMinor_b176772e6fb7e438: function(arg0) {
            const ret = arg0.deviceVersionMinor;
            return ret;
        },
        __wbg_deviceVersionSubminor_8f5f247420791076: function(arg0) {
            const ret = arg0.deviceVersionSubminor;
            return ret;
        },
        __wbg_downloadDdiAsset_d6285ee3d2879e82: function() { return handleError(function (arg0, arg1) {
            const ret = downloadDdiAsset(getStringFromWasm0(arg0, arg1));
            return ret;
        }, arguments); },
        __wbg_downloadPairingFile_2484077ef0cd39a3: function() { return handleError(function (arg0, arg1) {
            downloadPairingFile(getArrayU8FromWasm0(arg0, arg1));
        }, arguments); },
        __wbg_error_757e9472f8410341: function(arg0, arg1) {
            let deferred0_0;
            let deferred0_1;
            try {
                deferred0_0 = arg0;
                deferred0_1 = arg1;
                console.error(getStringFromWasm0(arg0, arg1));
            } finally {
                wasm.__wbindgen_free(deferred0_0, deferred0_1, 1);
            }
        },
        __wbg_executeScript_91db0bed460456ee: function(arg0, arg1, arg2, arg3, arg4, arg5) {
            const ret = executeScript(getStringFromWasm0(arg0, arg1), arg2 >>> 0, arg3, arg4, arg5);
            return ret;
        },
        __wbg_getDevices_c328966f8d1e798a: function(arg0) {
            const ret = arg0.getDevices();
            return ret;
        },
        __wbg_getItem_49556a3e59cfb688: function() { return handleError(function (arg0, arg1, arg2, arg3) {
            const ret = arg1.getItem(getStringFromWasm0(arg2, arg3));
            var ptr1 = isLikeNone(ret) ? 0 : passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            var len1 = WASM_VECTOR_LEN;
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 1, len1, true);
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 0, ptr1, true);
        }, arguments); },
        __wbg_getRandomValues_01076ebaa66264dc: function() { return handleError(function (arg0, arg1) {
            globalThis.crypto.getRandomValues(getArrayU8FromWasm0(arg0, arg1));
        }, arguments); },
        __wbg_getRandomValues_5d8c030b527203a6: function() { return handleError(function (arg0, arg1) {
            globalThis.crypto.getRandomValues(getArrayU8FromWasm0(arg0, arg1));
        }, arguments); },
        __wbg_getRandomValues_8b6f1f663e6f188d: function() { return handleError(function (arg0, arg1) {
            globalThis.crypto.getRandomValues(getArrayU8FromWasm0(arg0, arg1));
        }, arguments); },
        __wbg_getRandomValues_d2908e0b99612b91: function() { return handleError(function (arg0, arg1) {
            arg0.getRandomValues(arg1);
        }, arguments); },
        __wbg_get_2080c49015e35254: function() { return handleError(function (arg0, arg1) {
            const ret = Reflect.get(arg0, arg1);
            return ret;
        }, arguments); },
        __wbg_get_d7176cfb76d71114: function(arg0, arg1) {
            const ret = arg0[arg1 >>> 0];
            return ret;
        },
        __wbg_get_unchecked_e6325ad374eff861: function(arg0, arg1) {
            const ret = arg0[arg1 >>> 0];
            return ret;
        },
        __wbg_has_2c4d5cf25ec8c1cf: function() { return handleError(function (arg0, arg1) {
            const ret = Reflect.has(arg0, arg1);
            return ret;
        }, arguments); },
        __wbg_instanceof_Error_74e3cca0c4a69161: function(arg0) {
            let result;
            try {
                result = arg0 instanceof Error;
            } catch (_) {
                result = false;
            }
            const ret = result;
            return ret;
        },
        __wbg_instanceof_UsbDevice_0f260d27f49462f8: function(arg0) {
            let result;
            try {
                result = arg0 instanceof USBDevice;
            } catch (_) {
                result = false;
            }
            const ret = result;
            return ret;
        },
        __wbg_instanceof_Window_5cf453f5639aa1a2: function(arg0) {
            let result;
            try {
                result = arg0 instanceof Window;
            } catch (_) {
                result = false;
            }
            const ret = result;
            return ret;
        },
        __wbg_instanceof_WorkerGlobalScope_a8f1cd8c19b6daec: function(arg0) {
            let result;
            try {
                result = arg0 instanceof WorkerGlobalScope;
            } catch (_) {
                result = false;
            }
            const ret = result;
            return ret;
        },
        __wbg_interfaceClass_e9f7a6ab7d24b4ea: function(arg0) {
            const ret = arg0.interfaceClass;
            return ret;
        },
        __wbg_interfaceName_aa97827b57be00d8: function(arg0, arg1) {
            const ret = arg1.interfaceName;
            var ptr1 = isLikeNone(ret) ? 0 : passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            var len1 = WASM_VECTOR_LEN;
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 1, len1, true);
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 0, ptr1, true);
        },
        __wbg_interfaceNumber_241dbd2183d8da71: function(arg0) {
            const ret = arg0.interfaceNumber;
            return ret;
        },
        __wbg_interfaceProtocol_c75cf38764db24c4: function(arg0) {
            const ret = arg0.interfaceProtocol;
            return ret;
        },
        __wbg_interfaceSubclass_1483a0f59e18ea42: function(arg0) {
            const ret = arg0.interfaceSubclass;
            return ret;
        },
        __wbg_interfaces_1599402754d38b7f: function(arg0) {
            const ret = arg0.interfaces;
            return ret;
        },
        __wbg_length_186163212ffe79c3: function(arg0) {
            const ret = arg0.length;
            return ret;
        },
        __wbg_length_b03a0fabb109b1e9: function(arg0) {
            const ret = arg0.length;
            return ret;
        },
        __wbg_localStorage_6827cfe6db14a9f6: function() { return handleError(function (arg0) {
            const ret = arg0.localStorage;
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        }, arguments); },
        __wbg_manufacturerName_3989a75fba6be1b1: function(arg0, arg1) {
            const ret = arg1.manufacturerName;
            var ptr1 = isLikeNone(ret) ? 0 : passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            var len1 = WASM_VECTOR_LEN;
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 1, len1, true);
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 0, ptr1, true);
        },
        __wbg_message_43d8c8f1d543a349: function(arg0) {
            const ret = arg0.message;
            return ret;
        },
        __wbg_msCrypto_d5f06fad6bf1409b: function(arg0) {
            const ret = arg0.msCrypto;
            return ret;
        },
        __wbg_name_d1fa514fdca6a975: function(arg0) {
            const ret = arg0.name;
            return ret;
        },
        __wbg_navigator_9641ab32fa612dd1: function(arg0) {
            const ret = arg0.navigator;
            return ret;
        },
        __wbg_navigator_c17f443a6fe5d38d: function(arg0) {
            const ret = arg0.navigator;
            return ret;
        },
        __wbg_new_13de428334042d26: function(arg0) {
            const ret = new Uint8Array(arg0);
            return ret;
        },
        __wbg_new_787b9fb330d55d78: function(arg0, arg1) {
            const ret = new Error(getStringFromWasm0(arg0, arg1));
            return ret;
        },
        __wbg_new_bb74001155cb8ca8: function() {
            const ret = new Error();
            return ret;
        },
        __wbg_new_cd4348290afae586: function() {
            const ret = new Object();
            return ret;
        },
        __wbg_new_from_slice_b8daf545a41c6aa0: function(arg0, arg1) {
            const ret = new Uint8Array(getArrayU8FromWasm0(arg0, arg1));
            return ret;
        },
        __wbg_new_typed_e09da9dae6ee5935: function(arg0, arg1) {
            try {
                var state0 = {a: arg0, b: arg1};
                var cb0 = (arg0, arg1) => {
                    const a = state0.a;
                    state0.a = 0;
                    try {
                        return wasm_bindgen_5467c708418af48b___convert__closures_____invoke___js_sys_5053760eee5a6d74___Function_fn_wasm_bindgen_5467c708418af48b___JsValue_____wasm_bindgen_5467c708418af48b___sys__Undefined___js_sys_5053760eee5a6d74___Function_fn_wasm_bindgen_5467c708418af48b___JsValue_____wasm_bindgen_5467c708418af48b___sys__Undefined_______true_(a, state0.b, arg0, arg1);
                    } finally {
                        state0.a = a;
                    }
                };
                const ret = new Promise(cb0);
                return ret;
            } finally {
                state0.a = 0;
            }
        },
        __wbg_new_with_length_01b143a7e5dd5a3e: function(arg0) {
            const ret = new Uint8Array(arg0 >>> 0);
            return ret;
        },
        __wbg_node_86166ff8ce1f2002: function(arg0) {
            const ret = arg0.node;
            return ret;
        },
        __wbg_now_463ac581d2fc7ea3: function() {
            const ret = Date.now();
            return ret;
        },
        __wbg_now_d4b1cfcea21d8eeb: function(arg0) {
            const ret = arg0.now();
            return ret;
        },
        __wbg_open_796a23d7e65fdeab: function(arg0) {
            const ret = arg0.open();
            return ret;
        },
        __wbg_performance_fe1cd369e098d4d0: function(arg0) {
            const ret = arg0.performance;
            return ret;
        },
        __wbg_process_91f425a63f58e399: function(arg0) {
            const ret = arg0.process;
            return ret;
        },
        __wbg_productId_62c6791be502591d: function(arg0) {
            const ret = arg0.productId;
            return ret;
        },
        __wbg_productName_361f448dd53b318b: function(arg0, arg1) {
            const ret = arg1.productName;
            var ptr1 = isLikeNone(ret) ? 0 : passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            var len1 = WASM_VECTOR_LEN;
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 1, len1, true);
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 0, ptr1, true);
        },
        __wbg_prototypesetcall_13162965d1fe7aa3: function(arg0, arg1, arg2) {
            Uint8Array.prototype.set.call(getArrayU8FromWasm0(arg0, arg1), arg2);
        },
        __wbg_queueMicrotask_1e8503a8a690f0a3: function(arg0) {
            const ret = arg0.queueMicrotask;
            return ret;
        },
        __wbg_queueMicrotask_4a1a4d8dd332373b: function(arg0) {
            queueMicrotask(arg0);
        },
        __wbg_randomFillSync_34b023059e3363de: function() { return handleError(function (arg0, arg1) {
            arg0.randomFillSync(arg1);
        }, arguments); },
        __wbg_releaseInterface_0cd4007b3d31f3ec: function(arg0, arg1) {
            const ret = arg0.releaseInterface(arg1);
            return ret;
        },
        __wbg_requestDevice_b32d5fb341bc0304: function(arg0, arg1) {
            const ret = arg0.requestDevice(arg1);
            return ret;
        },
        __wbg_require_9a7d8cc2e1d275c0: function() { return handleError(function () {
            const ret = module.require;
            return ret;
        }, arguments); },
        __wbg_reset_9e4f410a20836d44: function(arg0) {
            const ret = arg0.reset();
            return ret;
        },
        __wbg_resolve_dbf78ab4942478b0: function(arg0) {
            const ret = Promise.resolve(arg0);
            return ret;
        },
        __wbg_selectConfiguration_4acc1da30dcf525d: function(arg0, arg1) {
            const ret = arg0.selectConfiguration(arg1);
            return ret;
        },
        __wbg_sendDeveloperDiskImageTss_257fb3e71ca6e290: function() { return handleError(function (arg0, arg1, arg2, arg3) {
            var v0 = getArrayU8FromWasm0(arg2, arg3).slice();
            wasm.__wbindgen_free(arg2, arg3 * 1, 1);
            const ret = sendDeveloperDiskImageTss(getStringFromWasm0(arg0, arg1), v0);
            return ret;
        }, arguments); },
        __wbg_serialNumber_7a40b1ee244e43f2: function(arg0, arg1) {
            const ret = arg1.serialNumber;
            var ptr1 = isLikeNone(ret) ? 0 : passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            var len1 = WASM_VECTOR_LEN;
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 1, len1, true);
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 0, ptr1, true);
        },
        __wbg_setItem_cfa3cb31f271776a: function() { return handleError(function (arg0, arg1, arg2, arg3, arg4) {
            arg0.setItem(getStringFromWasm0(arg1, arg2), getStringFromWasm0(arg3, arg4));
        }, arguments); },
        __wbg_setTimeout_a60d83bec06b4345: function() { return handleError(function (arg0, arg1) {
            const ret = setTimeout(arg0, arg1);
            return ret;
        }, arguments); },
        __wbg_setTimeout_bc9fddf320be0449: function() { return handleError(function (arg0, arg1, arg2) {
            const ret = arg0.setTimeout(arg1, arg2);
            return ret;
        }, arguments); },
        __wbg_set_2793479888329cb6: function() { return handleError(function (arg0, arg1, arg2) {
            const ret = Reflect.set(arg0, arg1, arg2);
            return ret;
        }, arguments); },
        __wbg_set_filters_314e4e5b45810c8d: function(arg0, arg1, arg2) {
            arg0.filters = getArrayJsValueViewFromWasm0(arg1, arg2);
        },
        __wbg_set_index_81921916611970a2: function(arg0, arg1) {
            arg0.index = arg1;
        },
        __wbg_set_recipient_594acac539bb9d76: function(arg0, arg1) {
            arg0.recipient = __wbindgen_enum_UsbRecipient[arg1];
        },
        __wbg_set_request_2ccbfc4280124ac1: function(arg0, arg1) {
            arg0.request = arg1;
        },
        __wbg_set_request_type_a3d5aece2bd828f4: function(arg0, arg1) {
            arg0.requestType = __wbindgen_enum_UsbRequestType[arg1];
        },
        __wbg_set_value_2926d4d8489d0ca5: function(arg0, arg1) {
            arg0.value = arg1;
        },
        __wbg_set_vendor_id_e714eebaf5b87439: function(arg0, arg1) {
            arg0.vendorId = arg1;
        },
        __wbg_stack_575c4e0918581b9c: function(arg0, arg1) {
            const ret = arg1.stack;
            const ptr1 = passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len1 = WASM_VECTOR_LEN;
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 1, len1, true);
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 0, ptr1, true);
        },
        __wbg_static_accessor_GLOBAL_THIS_003ee833af9699fc: function() {
            const ret = typeof globalThis === 'undefined' ? undefined : globalThis;
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_static_accessor_GLOBAL_e4293fb22cbe77da: function() {
            const ret = typeof global === 'undefined' ? undefined : global;
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_static_accessor_SELF_53bb20457401453d: function() {
            const ret = typeof self === 'undefined' ? undefined : self;
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_static_accessor_WINDOW_b5e0810bfecb7feb: function() {
            const ret = typeof window === 'undefined' ? undefined : window;
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_status_11fd988dacb09582: function(arg0) {
            const ret = arg0.status;
            return (__wbindgen_enum_UsbTransferStatus.indexOf(ret) + 1 || 4) - 1;
        },
        __wbg_status_ed897be5d7483b04: function(arg0) {
            const ret = arg0.status;
            return (__wbindgen_enum_UsbTransferStatus.indexOf(ret) + 1 || 4) - 1;
        },
        __wbg_subarray_58f388a9247ac0bb: function(arg0, arg1, arg2) {
            const ret = arg0.subarray(arg1 >>> 0, arg2 >>> 0);
            return ret;
        },
        __wbg_then_656f253a5dd7d8ea: function(arg0, arg1, arg2) {
            const ret = arg0.then(arg1, arg2);
            return ret;
        },
        __wbg_then_e3f7f2d365708be8: function(arg0, arg1) {
            const ret = arg0.then(arg1);
            return ret;
        },
        __wbg_transferIn_99690548102d2a9c: function(arg0, arg1, arg2) {
            const ret = arg0.transferIn(arg1, arg2 >>> 0);
            return ret;
        },
        __wbg_transferOut_135c9528c22e512d: function() { return handleError(function (arg0, arg1, arg2) {
            const ret = arg0.transferOut(arg1, arg2);
            return ret;
        }, arguments); },
        __wbg_usbVersionMajor_4a35d96fd8f54720: function(arg0) {
            const ret = arg0.usbVersionMajor;
            return ret;
        },
        __wbg_usbVersionMinor_b7e747173ae8cec1: function(arg0) {
            const ret = arg0.usbVersionMinor;
            return ret;
        },
        __wbg_usbVersionSubminor_0970236729484848: function(arg0) {
            const ret = arg0.usbVersionSubminor;
            return ret;
        },
        __wbg_usb_157349761850586c: function(arg0) {
            const ret = arg0.usb;
            return ret;
        },
        __wbg_usb_9abb50f5953f5437: function(arg0) {
            const ret = arg0.usb;
            return ret;
        },
        __wbg_vendorId_d40ebcffdfe25f7f: function(arg0) {
            const ret = arg0.vendorId;
            return ret;
        },
        __wbg_versions_6e128a981b0df859: function(arg0) {
            const ret = arg0.versions;
            return ret;
        },
        __wbindgen_generic_0000000000000001: function(arg0, arg1) {
            // Cast intrinsic for `Closure(Closure { owned: true, function: Function { arguments: [Externref], shim_idx: 736, ret: Result(Unit), inner_ret: Some(Result(Unit)) }, mutable: true }) -> Externref`.
            const ret = makeMutClosure(arg0, arg1, wasm_bindgen_5467c708418af48b___convert__closures_____invoke___wasm_bindgen_5467c708418af48b___JsValue__core_6a51abefd5362b2___result__Result_____wasm_bindgen_5467c708418af48b___JsError___true_);
            return ret;
        },
        __wbindgen_generic_0000000000000002: function(arg0, arg1) {
            // Cast intrinsic for `Closure(Closure { owned: true, function: Function { arguments: [NamedExternref("Array<any>")], shim_idx: 579, ret: Result(Unit), inner_ret: Some(Result(Unit)) }, mutable: true }) -> Externref`.
            const ret = makeMutClosure(arg0, arg1, wasm_bindgen_5467c708418af48b___convert__closures_____invoke___js_sys_5053760eee5a6d74___Array_web_sys_18bb29569eaa12d8___features__gen_UsbDevice__UsbDevice___core_6a51abefd5362b2___result__Result_____wasm_bindgen_5467c708418af48b___JsError___true_);
            return ret;
        },
        __wbindgen_generic_0000000000000003: function(arg0, arg1) {
            // Cast intrinsic for `Closure(Closure { owned: true, function: Function { arguments: [NamedExternref("USBDevice")], shim_idx: 579, ret: Result(Unit), inner_ret: Some(Result(Unit)) }, mutable: true }) -> Externref`.
            const ret = makeMutClosure(arg0, arg1, wasm_bindgen_5467c708418af48b___convert__closures_____invoke___js_sys_5053760eee5a6d74___Array_web_sys_18bb29569eaa12d8___features__gen_UsbDevice__UsbDevice___core_6a51abefd5362b2___result__Result_____wasm_bindgen_5467c708418af48b___JsError___true__6);
            return ret;
        },
        __wbindgen_generic_0000000000000004: function(arg0, arg1) {
            // Cast intrinsic for `Closure(Closure { owned: true, function: Function { arguments: [NamedExternref("USBInTransferResult")], shim_idx: 824, ret: Result(Unit), inner_ret: Some(Result(Unit)) }, mutable: true }) -> Externref`.
            const ret = makeMutClosure(arg0, arg1, wasm_bindgen_5467c708418af48b___convert__closures_____invoke___wasm_bindgen_5467c708418af48b___sys__Undefined__core_6a51abefd5362b2___result__Result_____wasm_bindgen_5467c708418af48b___JsError___true_);
            return ret;
        },
        __wbindgen_generic_0000000000000005: function(arg0, arg1) {
            // Cast intrinsic for `Closure(Closure { owned: true, function: Function { arguments: [NamedExternref("Uint8Array")], shim_idx: 579, ret: Result(Unit), inner_ret: Some(Result(Unit)) }, mutable: true }) -> Externref`.
            const ret = makeMutClosure(arg0, arg1, wasm_bindgen_5467c708418af48b___convert__closures_____invoke___js_sys_5053760eee5a6d74___Array_web_sys_18bb29569eaa12d8___features__gen_UsbDevice__UsbDevice___core_6a51abefd5362b2___result__Result_____wasm_bindgen_5467c708418af48b___JsError___true__8);
            return ret;
        },
        __wbindgen_generic_0000000000000006: function(arg0, arg1) {
            // Cast intrinsic for `Closure(Closure { owned: true, function: Function { arguments: [NamedExternref("undefined")], shim_idx: 824, ret: Result(Unit), inner_ret: Some(Result(Unit)) }, mutable: true }) -> Externref`.
            const ret = makeMutClosure(arg0, arg1, wasm_bindgen_5467c708418af48b___convert__closures_____invoke___wasm_bindgen_5467c708418af48b___sys__Undefined__core_6a51abefd5362b2___result__Result_____wasm_bindgen_5467c708418af48b___JsError___true__9);
            return ret;
        },
        __wbindgen_generic_0000000000000007: function(arg0, arg1) {
            // Cast intrinsic for `Closure(Closure { owned: true, function: Function { arguments: [String], shim_idx: 577, ret: NamedExternref("Promise<any>"), inner_ret: Some(NamedExternref("Promise<any>")) }, mutable: false }) -> Externref`.
            const ret = makeClosure(arg0, arg1, wasm_bindgen_5467c708418af48b___convert__closures_____invoke___alloc_e55a19737d9c830c___string__String__js_sys_5053760eee5a6d74___Promise__true_);
            return ret;
        },
        __wbindgen_generic_0000000000000008: function(arg0, arg1) {
            // Cast intrinsic for `Closure(Closure { owned: true, function: Function { arguments: [String], shim_idx: 578, ret: Unit, inner_ret: Some(Unit) }, mutable: false }) -> Externref`.
            const ret = makeClosure(arg0, arg1, wasm_bindgen_5467c708418af48b___convert__closures_____invoke___alloc_e55a19737d9c830c___string__String______true_);
            return ret;
        },
        __wbindgen_generic_0000000000000009: function(arg0, arg1) {
            // Cast intrinsic for `Closure(Closure { owned: true, function: Function { arguments: [U64, U64], shim_idx: 580, ret: NamedExternref("Promise<any>"), inner_ret: Some(NamedExternref("Promise<any>")) }, mutable: false }) -> Externref`.
            const ret = makeClosure(arg0, arg1, wasm_bindgen_5467c708418af48b___convert__closures_____invoke___u64__u64__js_sys_5053760eee5a6d74___Promise__true_);
            return ret;
        },
        __wbindgen_generic_000000000000000a: function(arg0, arg1) {
            // Cast intrinsic for `Closure(Closure { owned: true, function: Function { arguments: [], shim_idx: 121, ret: Unit, inner_ret: Some(Unit) }, mutable: true }) -> Externref`.
            const ret = makeMutClosure(arg0, arg1, wasm_bindgen_5467c708418af48b___convert__closures_____invoke_______true_);
            return ret;
        },
        __wbindgen_generic_000000000000000b: function(arg0, arg1) {
            // Cast intrinsic for `Closure(Closure { owned: true, function: Function { arguments: [], shim_idx: 1557, ret: Unit, inner_ret: Some(Unit) }, mutable: true }) -> Externref`.
            const ret = makeMutClosure(arg0, arg1, wasm_bindgen_5467c708418af48b___convert__closures_____invoke_______true__1_);
            return ret;
        },
        __wbindgen_generic_000000000000000c: function(arg0) {
            // Cast intrinsic for `F64 -> Externref`.
            const ret = arg0;
            return ret;
        },
        __wbindgen_generic_000000000000000d: function(arg0, arg1) {
            // Cast intrinsic for `Ref(Slice(U8)) -> NamedExternref("Uint8Array")`.
            const ret = getArrayU8FromWasm0(arg0, arg1);
            return ret;
        },
        __wbindgen_generic_000000000000000e: function(arg0, arg1) {
            // Cast intrinsic for `Ref(String) -> Externref`.
            const ret = getStringFromWasm0(arg0, arg1);
            return ret;
        },
        __wbindgen_init_externref_table: function() {
            const table = wasm.__wbindgen_externrefs;
            table.set(0, undefined);
            table.set(1024, undefined);
            table.set(1025, null);
            table.set(1026, true);
            table.set(1027, false);
        },
    };
    return {
        __proto__: null,
        "./jitserver_web_bg.js": import0,
    };
}

function wasm_bindgen_5467c708418af48b___convert__closures_____invoke_______true_(arg0, arg1) {
    wasm.wasm_bindgen_5467c708418af48b___convert__closures_____invoke_______true_(arg0, arg1);
}

function wasm_bindgen_5467c708418af48b___convert__closures_____invoke_______true__1_(arg0, arg1) {
    wasm.wasm_bindgen_5467c708418af48b___convert__closures_____invoke_______true__1_(arg0, arg1);
}

function wasm_bindgen_5467c708418af48b___convert__closures_____invoke___wasm_bindgen_5467c708418af48b___JsValue__core_6a51abefd5362b2___result__Result_____wasm_bindgen_5467c708418af48b___JsError___true_(arg0, arg1, arg2) {
    const ret = wasm.wasm_bindgen_5467c708418af48b___convert__closures_____invoke___wasm_bindgen_5467c708418af48b___JsValue__core_6a51abefd5362b2___result__Result_____wasm_bindgen_5467c708418af48b___JsError___true_(arg0, arg1, arg2);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

function wasm_bindgen_5467c708418af48b___convert__closures_____invoke___js_sys_5053760eee5a6d74___Array_web_sys_18bb29569eaa12d8___features__gen_UsbDevice__UsbDevice___core_6a51abefd5362b2___result__Result_____wasm_bindgen_5467c708418af48b___JsError___true_(arg0, arg1, arg2) {
    const ret = wasm.wasm_bindgen_5467c708418af48b___convert__closures_____invoke___js_sys_5053760eee5a6d74___Array_web_sys_18bb29569eaa12d8___features__gen_UsbDevice__UsbDevice___core_6a51abefd5362b2___result__Result_____wasm_bindgen_5467c708418af48b___JsError___true_(arg0, arg1, arg2);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

function wasm_bindgen_5467c708418af48b___convert__closures_____invoke___js_sys_5053760eee5a6d74___Array_web_sys_18bb29569eaa12d8___features__gen_UsbDevice__UsbDevice___core_6a51abefd5362b2___result__Result_____wasm_bindgen_5467c708418af48b___JsError___true__6(arg0, arg1, arg2) {
    const ret = wasm.wasm_bindgen_5467c708418af48b___convert__closures_____invoke___js_sys_5053760eee5a6d74___Array_web_sys_18bb29569eaa12d8___features__gen_UsbDevice__UsbDevice___core_6a51abefd5362b2___result__Result_____wasm_bindgen_5467c708418af48b___JsError___true__6(arg0, arg1, arg2);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

function wasm_bindgen_5467c708418af48b___convert__closures_____invoke___wasm_bindgen_5467c708418af48b___sys__Undefined__core_6a51abefd5362b2___result__Result_____wasm_bindgen_5467c708418af48b___JsError___true_(arg0, arg1, arg2) {
    const ret = wasm.wasm_bindgen_5467c708418af48b___convert__closures_____invoke___wasm_bindgen_5467c708418af48b___sys__Undefined__core_6a51abefd5362b2___result__Result_____wasm_bindgen_5467c708418af48b___JsError___true_(arg0, arg1, arg2);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

function wasm_bindgen_5467c708418af48b___convert__closures_____invoke___js_sys_5053760eee5a6d74___Array_web_sys_18bb29569eaa12d8___features__gen_UsbDevice__UsbDevice___core_6a51abefd5362b2___result__Result_____wasm_bindgen_5467c708418af48b___JsError___true__8(arg0, arg1, arg2) {
    const ret = wasm.wasm_bindgen_5467c708418af48b___convert__closures_____invoke___js_sys_5053760eee5a6d74___Array_web_sys_18bb29569eaa12d8___features__gen_UsbDevice__UsbDevice___core_6a51abefd5362b2___result__Result_____wasm_bindgen_5467c708418af48b___JsError___true__8(arg0, arg1, arg2);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

function wasm_bindgen_5467c708418af48b___convert__closures_____invoke___wasm_bindgen_5467c708418af48b___sys__Undefined__core_6a51abefd5362b2___result__Result_____wasm_bindgen_5467c708418af48b___JsError___true__9(arg0, arg1, arg2) {
    const ret = wasm.wasm_bindgen_5467c708418af48b___convert__closures_____invoke___wasm_bindgen_5467c708418af48b___sys__Undefined__core_6a51abefd5362b2___result__Result_____wasm_bindgen_5467c708418af48b___JsError___true__9(arg0, arg1, arg2);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

function wasm_bindgen_5467c708418af48b___convert__closures_____invoke___js_sys_5053760eee5a6d74___Function_fn_wasm_bindgen_5467c708418af48b___JsValue_____wasm_bindgen_5467c708418af48b___sys__Undefined___js_sys_5053760eee5a6d74___Function_fn_wasm_bindgen_5467c708418af48b___JsValue_____wasm_bindgen_5467c708418af48b___sys__Undefined_______true_(arg0, arg1, arg2, arg3) {
    wasm.wasm_bindgen_5467c708418af48b___convert__closures_____invoke___js_sys_5053760eee5a6d74___Function_fn_wasm_bindgen_5467c708418af48b___JsValue_____wasm_bindgen_5467c708418af48b___sys__Undefined___js_sys_5053760eee5a6d74___Function_fn_wasm_bindgen_5467c708418af48b___JsValue_____wasm_bindgen_5467c708418af48b___sys__Undefined_______true_(arg0, arg1, arg2, arg3);
}

function wasm_bindgen_5467c708418af48b___convert__closures_____invoke___u64__u64__js_sys_5053760eee5a6d74___Promise__true_(arg0, arg1, arg2, arg3) {
    const ret = wasm.wasm_bindgen_5467c708418af48b___convert__closures_____invoke___u64__u64__js_sys_5053760eee5a6d74___Promise__true_(arg0, arg1, arg2, arg3);
    return ret;
}

function wasm_bindgen_5467c708418af48b___convert__closures_____invoke___alloc_e55a19737d9c830c___string__String______true_(arg0, arg1, arg2) {
    const ptr0 = passStringToWasm0(arg2, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    wasm.wasm_bindgen_5467c708418af48b___convert__closures_____invoke___alloc_e55a19737d9c830c___string__String______true_(arg0, arg1, ptr0, len0);
}

function wasm_bindgen_5467c708418af48b___convert__closures_____invoke___alloc_e55a19737d9c830c___string__String__js_sys_5053760eee5a6d74___Promise__true_(arg0, arg1, arg2) {
    const ptr0 = passStringToWasm0(arg2, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.wasm_bindgen_5467c708418af48b___convert__closures_____invoke___alloc_e55a19737d9c830c___string__String__js_sys_5053760eee5a6d74___Promise__true_(arg0, arg1, ptr0, len0);
    return ret;
}


const __wbindgen_enum_UsbRecipient = ["device", "interface", "endpoint", "other"];


const __wbindgen_enum_UsbRequestType = ["standard", "class", "vendor"];


const __wbindgen_enum_UsbTransferStatus = ["ok", "stall", "babble"];
const BrowserAppFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_browserapp_free(ptr, 1));

function addToExternrefTable0(obj) {
    const idx = wasm.__externref_table_alloc();
    wasm.__wbindgen_externrefs.set(idx, obj);
    return idx;
}

const CLOSURE_DTORS = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(state => wasm.__wbindgen_destroy_closure(state.a, state.b));

function debugString(val) {
    switch (typeof val) {
        // primitive types
        case 'number':
        case 'boolean':
        case 'undefined':
        return `${val}`;
        case 'string':
        return JSON.stringify(val);
        case 'bigint':
        return `${val}n`;
        case 'symbol':
        return val.description !== undefined
            ? `Symbol(${val.description})`
            : 'Symbol';
        case 'function':
        return typeof val.name === 'string' && val.name !== ''
            ? `Function(${val.name})`
            : 'Function';
        case 'object': {
            if (val === null) {
                return 'null';
            }
            // objects
            if (Array.isArray(val)) {
                return '[' + Array.from(val, debugString).join(', ') + ']';
            }
            // errors
            if (val instanceof Error) {
                return `${val.name}: ${val.message}\n${val.stack}`;
            }

            const toStringOutput = toString.call(val);
            // Test for built-in
            const className = /\[object ([^\]]+)\]/.exec(toStringOutput)?.[1];

            // Failed to match the standard '[object ClassName]'
            if (className === undefined) {
                return toStringOutput;
            }
            if (className === 'Object') {
                // we're a user defined class or Object
                // JSON.stringify avoids problems with cycles, and is generally much
                // easier than looping through ownProperties of `val`.
                try {
                    return 'Object(' + JSON.stringify(val) + ')';
                } catch (_) {
                    return 'Object';
                }
            }
            // TODO we could test for more things here, like `Set`s and `Map`s.
            return className;
        }
        // Per MDN: 'This list of values is exhaustive.'
        // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/typeof#description
    }
}

function getArrayJsValueViewFromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    const mem = getDataViewMemory0();
    const result = [];
    for (let i = ptr; i < ptr + 4 * len; i += 4) {
        result.push(wasm.__wbindgen_externrefs.get(mem.getUint32(i, true)));
    }
    return result;
}

function getArrayU8FromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return getUint8ArrayMemory0().subarray(ptr / 1, ptr / 1 + len);
}

let cachedDataViewMemory0 = null;
function getDataViewMemory0() {
    if (cachedDataViewMemory0 === null || cachedDataViewMemory0.buffer.detached === true || (cachedDataViewMemory0.buffer.detached === undefined && cachedDataViewMemory0.buffer !== wasm.memory.buffer)) {
        cachedDataViewMemory0 = new DataView(wasm.memory.buffer);
    }
    return cachedDataViewMemory0;
}

function getStringFromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return decodeText(getUint8ArrayMemory0().subarray(ptr, ptr + len));
}

let cachedUint8ArrayMemory0 = null;
function getUint8ArrayMemory0() {
    if (cachedUint8ArrayMemory0 === null || cachedUint8ArrayMemory0.byteLength === 0) {
        cachedUint8ArrayMemory0 = new Uint8Array(wasm.memory.buffer);
    }
    return cachedUint8ArrayMemory0;
}

function handleError(f, args) {
    try {
        return f.apply(this, args);
    } catch (e) {
        const idx = addToExternrefTable0(e);
        wasm.__wbindgen_exn_store(idx);
    }
}

function isLikeNone(x) {
    return x === undefined || x === null;
}

function makeClosure(arg0, arg1, f) {
    const state = { a: arg0, b: arg1, cnt: 1 };
    const real = (...args) => {

        // First up with a closure we increment the internal reference
        // count. This ensures that the Rust closure environment won't
        // be deallocated while we're invoking it.
        state.cnt++;
        try {
            return f(state.a, state.b, ...args);
        } finally {
            real._wbg_cb_unref();
        }
    };
    real._wbg_cb_unref = () => {
        if (--state.cnt === 0) {
            wasm.__wbindgen_destroy_closure(state.a, state.b);
            state.a = 0;
            CLOSURE_DTORS.unregister(state);
        }
    };
    CLOSURE_DTORS.register(real, state, state);
    return real;
}

function makeMutClosure(arg0, arg1, f) {
    const state = { a: arg0, b: arg1, cnt: 1 };
    const real = (...args) => {

        // First up with a closure we increment the internal reference
        // count. This ensures that the Rust closure environment won't
        // be deallocated while we're invoking it.
        state.cnt++;
        const a = state.a;
        state.a = 0;
        try {
            return f(a, state.b, ...args);
        } finally {
            state.a = a;
            real._wbg_cb_unref();
        }
    };
    real._wbg_cb_unref = () => {
        if (--state.cnt === 0) {
            wasm.__wbindgen_destroy_closure(state.a, state.b);
            state.a = 0;
            CLOSURE_DTORS.unregister(state);
        }
    };
    CLOSURE_DTORS.register(real, state, state);
    return real;
}

function passStringToWasm0(arg, malloc, realloc) {
    if (realloc === undefined) {
        const buf = cachedTextEncoder.encode(arg);
        const ptr = malloc(buf.length, 1) >>> 0;
        getUint8ArrayMemory0().subarray(ptr, ptr + buf.length).set(buf);
        WASM_VECTOR_LEN = buf.length;
        return ptr;
    }

    let len = arg.length;
    let ptr = malloc(len, 1) >>> 0;

    const mem = getUint8ArrayMemory0();

    let offset = 0;

    for (; offset < len; offset++) {
        const code = arg.charCodeAt(offset);
        if (code > 0x7F) break;
        mem[ptr + offset] = code;
    }
    if (offset !== len) {
        if (offset !== 0) {
            arg = arg.slice(offset);
        }
        ptr = realloc(ptr, len, len = offset + arg.length * 3, 1) >>> 0;
        const view = getUint8ArrayMemory0().subarray(ptr + offset, ptr + len);
        const ret = cachedTextEncoder.encodeInto(arg, view);

        offset += ret.written;
        ptr = realloc(ptr, len, offset, 1) >>> 0;
    }

    WASM_VECTOR_LEN = offset;
    return ptr;
}

function takeFromExternrefTable0(idx) {
    const value = wasm.__wbindgen_externrefs.get(idx);
    wasm.__externref_table_dealloc(idx);
    return value;
}

let cachedTextDecoder = new TextDecoder('utf-8', { ignoreBOM: true });
cachedTextDecoder.decode();
const MAX_SAFARI_DECODE_BYTES = 2146435072;
let numBytesDecoded = 0;
function decodeText(bytes) {
    numBytesDecoded += bytes.length;
    if (numBytesDecoded >= MAX_SAFARI_DECODE_BYTES) {
        cachedTextDecoder = new TextDecoder('utf-8', { ignoreBOM: true });
        cachedTextDecoder.decode();
        numBytesDecoded = bytes.length;
    }
    return cachedTextDecoder.decode(bytes);
}

const cachedTextEncoder = new TextEncoder();

if (!('encodeInto' in cachedTextEncoder)) {
    cachedTextEncoder.encodeInto = function (arg, view) {
        const buf = cachedTextEncoder.encode(arg);
        view.set(buf);
        return {
            read: arg.length,
            written: buf.length
        };
    };
}

let WASM_VECTOR_LEN = 0;

let wasmModule, wasmInstance, wasm;
function __wbg_finalize_init(instance, module) {
    wasmInstance = instance;
    wasm = instance.exports;
    wasmModule = module;
    cachedDataViewMemory0 = null;
    cachedUint8ArrayMemory0 = null;
    wasm.__wbindgen_start();
    return wasm;
}

async function __wbg_load(module, imports) {
    if (typeof Response === 'function' && module instanceof Response) {
        if (!module.ok) {
            throw new Error(`failed to fetch Wasm: ${module.status} ${module.statusText} fetching '${module.url}'`);
        }

        if (typeof WebAssembly.instantiateStreaming === 'function') {
            try {
                return await WebAssembly.instantiateStreaming(module, imports);
            } catch (e) {
                const validResponse = expectedResponseType(module.type);

                if (validResponse && module.headers.get('Content-Type') !== 'application/wasm') {
                    console.warn("`WebAssembly.instantiateStreaming` failed because your server does not serve Wasm with `application/wasm` MIME type. Falling back to `WebAssembly.instantiate` which is slower. Original error:\n", e);

                } else { throw e; }
            }
        }

        const bytes = await module.arrayBuffer();
        return await WebAssembly.instantiate(bytes, imports);
    } else {
        const instance = await WebAssembly.instantiate(module, imports);

        if (instance instanceof WebAssembly.Instance) {
            return { instance, module };
        } else {
            return instance;
        }
    }

    function expectedResponseType(type) {
        switch (type) {
            case 'basic': case 'cors': case 'default': return true;
        }
        return false;
    }
}

function initSync(module) {
    if (wasm !== undefined) return wasm;


    if (module !== undefined) {
        if (Object.getPrototypeOf(module) === Object.prototype) {
            ({module} = module)
        } else {
            console.warn('using deprecated parameters for `initSync()`; pass a single object instead')
        }
    }

    const imports = __wbg_get_imports();
    if (!(module instanceof WebAssembly.Module)) {
        module = new WebAssembly.Module(module);
    }
    const instance = new WebAssembly.Instance(module, imports);
    return __wbg_finalize_init(instance, module);
}

let __wbg_init_promise;
async function __wbg_init(module_or_path) {
    if (wasm !== undefined) return wasm;
    if (__wbg_init_promise === undefined) {
        __wbg_init_promise = __wbg_init_once(module_or_path);
        __wbg_init_promise.catch(() => { __wbg_init_promise = undefined; });
    }
    return __wbg_init_promise;
}

async function __wbg_init_once(module_or_path) {

    if (module_or_path !== undefined) {
        if (Object.getPrototypeOf(module_or_path) === Object.prototype) {
            ({module_or_path} = module_or_path)
        } else {
            console.warn('using deprecated parameters for the initialization function; pass a single object instead')
        }
    }

    if (module_or_path === undefined) {
        module_or_path = new URL('jitserver_web_bg.wasm', import.meta.url);
    }
    const imports = __wbg_get_imports();

    if (typeof module_or_path === 'string' || (typeof Request === 'function' && module_or_path instanceof Request) || (typeof URL === 'function' && module_or_path instanceof URL)) {
        module_or_path = fetch(module_or_path);
    }

    const { instance, module } = await __wbg_load(await module_or_path, imports);

    return __wbg_finalize_init(instance, module);
}

export { initSync, __wbg_init as default };
