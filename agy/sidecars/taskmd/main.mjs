import { createRequire as __taskmdCreateRequire } from 'node:module'; const require = __taskmdCreateRequire(import.meta.url);
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// node_modules/.pnpm/react@18.3.1/node_modules/react/cjs/react.production.min.js
var require_react_production_min = __commonJS({
  "node_modules/.pnpm/react@18.3.1/node_modules/react/cjs/react.production.min.js"(exports) {
    "use strict";
    var l = Symbol.for("react.element");
    var n = Symbol.for("react.portal");
    var p = Symbol.for("react.fragment");
    var q = Symbol.for("react.strict_mode");
    var r = Symbol.for("react.profiler");
    var t = Symbol.for("react.provider");
    var u = Symbol.for("react.context");
    var v = Symbol.for("react.forward_ref");
    var w = Symbol.for("react.suspense");
    var x = Symbol.for("react.memo");
    var y = Symbol.for("react.lazy");
    var z = Symbol.iterator;
    function A(a) {
      if (null === a || "object" !== typeof a) return null;
      a = z && a[z] || a["@@iterator"];
      return "function" === typeof a ? a : null;
    }
    __name(A, "A");
    var B = { isMounted: /* @__PURE__ */ __name(function() {
      return false;
    }, "isMounted"), enqueueForceUpdate: /* @__PURE__ */ __name(function() {
    }, "enqueueForceUpdate"), enqueueReplaceState: /* @__PURE__ */ __name(function() {
    }, "enqueueReplaceState"), enqueueSetState: /* @__PURE__ */ __name(function() {
    }, "enqueueSetState") };
    var C = Object.assign;
    var D = {};
    function E(a, b, e) {
      this.props = a;
      this.context = b;
      this.refs = D;
      this.updater = e || B;
    }
    __name(E, "E");
    E.prototype.isReactComponent = {};
    E.prototype.setState = function(a, b) {
      if ("object" !== typeof a && "function" !== typeof a && null != a) throw Error("setState(...): takes an object of state variables to update or a function which returns an object of state variables.");
      this.updater.enqueueSetState(this, a, b, "setState");
    };
    E.prototype.forceUpdate = function(a) {
      this.updater.enqueueForceUpdate(this, a, "forceUpdate");
    };
    function F() {
    }
    __name(F, "F");
    F.prototype = E.prototype;
    function G(a, b, e) {
      this.props = a;
      this.context = b;
      this.refs = D;
      this.updater = e || B;
    }
    __name(G, "G");
    var H = G.prototype = new F();
    H.constructor = G;
    C(H, E.prototype);
    H.isPureReactComponent = true;
    var I = Array.isArray;
    var J = Object.prototype.hasOwnProperty;
    var K = { current: null };
    var L = { key: true, ref: true, __self: true, __source: true };
    function M(a, b, e) {
      var d, c = {}, k = null, h = null;
      if (null != b) for (d in void 0 !== b.ref && (h = b.ref), void 0 !== b.key && (k = "" + b.key), b) J.call(b, d) && !L.hasOwnProperty(d) && (c[d] = b[d]);
      var g = arguments.length - 2;
      if (1 === g) c.children = e;
      else if (1 < g) {
        for (var f = Array(g), m = 0; m < g; m++) f[m] = arguments[m + 2];
        c.children = f;
      }
      if (a && a.defaultProps) for (d in g = a.defaultProps, g) void 0 === c[d] && (c[d] = g[d]);
      return { $$typeof: l, type: a, key: k, ref: h, props: c, _owner: K.current };
    }
    __name(M, "M");
    function N(a, b) {
      return { $$typeof: l, type: a.type, key: b, ref: a.ref, props: a.props, _owner: a._owner };
    }
    __name(N, "N");
    function O(a) {
      return "object" === typeof a && null !== a && a.$$typeof === l;
    }
    __name(O, "O");
    function escape(a) {
      var b = { "=": "=0", ":": "=2" };
      return "$" + a.replace(/[=:]/g, function(a2) {
        return b[a2];
      });
    }
    __name(escape, "escape");
    var P = /\/+/g;
    function Q(a, b) {
      return "object" === typeof a && null !== a && null != a.key ? escape("" + a.key) : b.toString(36);
    }
    __name(Q, "Q");
    function R(a, b, e, d, c) {
      var k = typeof a;
      if ("undefined" === k || "boolean" === k) a = null;
      var h = false;
      if (null === a) h = true;
      else switch (k) {
        case "string":
        case "number":
          h = true;
          break;
        case "object":
          switch (a.$$typeof) {
            case l:
            case n:
              h = true;
          }
      }
      if (h) return h = a, c = c(h), a = "" === d ? "." + Q(h, 0) : d, I(c) ? (e = "", null != a && (e = a.replace(P, "$&/") + "/"), R(c, b, e, "", function(a2) {
        return a2;
      })) : null != c && (O(c) && (c = N(c, e + (!c.key || h && h.key === c.key ? "" : ("" + c.key).replace(P, "$&/") + "/") + a)), b.push(c)), 1;
      h = 0;
      d = "" === d ? "." : d + ":";
      if (I(a)) for (var g = 0; g < a.length; g++) {
        k = a[g];
        var f = d + Q(k, g);
        h += R(k, b, e, f, c);
      }
      else if (f = A(a), "function" === typeof f) for (a = f.call(a), g = 0; !(k = a.next()).done; ) k = k.value, f = d + Q(k, g++), h += R(k, b, e, f, c);
      else if ("object" === k) throw b = String(a), Error("Objects are not valid as a React child (found: " + ("[object Object]" === b ? "object with keys {" + Object.keys(a).join(", ") + "}" : b) + "). If you meant to render a collection of children, use an array instead.");
      return h;
    }
    __name(R, "R");
    function S(a, b, e) {
      if (null == a) return a;
      var d = [], c = 0;
      R(a, d, "", "", function(a2) {
        return b.call(e, a2, c++);
      });
      return d;
    }
    __name(S, "S");
    function T(a) {
      if (-1 === a._status) {
        var b = a._result;
        b = b();
        b.then(function(b2) {
          if (0 === a._status || -1 === a._status) a._status = 1, a._result = b2;
        }, function(b2) {
          if (0 === a._status || -1 === a._status) a._status = 2, a._result = b2;
        });
        -1 === a._status && (a._status = 0, a._result = b);
      }
      if (1 === a._status) return a._result.default;
      throw a._result;
    }
    __name(T, "T");
    var U = { current: null };
    var V = { transition: null };
    var W = { ReactCurrentDispatcher: U, ReactCurrentBatchConfig: V, ReactCurrentOwner: K };
    function X() {
      throw Error("act(...) is not supported in production builds of React.");
    }
    __name(X, "X");
    exports.Children = { map: S, forEach: /* @__PURE__ */ __name(function(a, b, e) {
      S(a, function() {
        b.apply(this, arguments);
      }, e);
    }, "forEach"), count: /* @__PURE__ */ __name(function(a) {
      var b = 0;
      S(a, function() {
        b++;
      });
      return b;
    }, "count"), toArray: /* @__PURE__ */ __name(function(a) {
      return S(a, function(a2) {
        return a2;
      }) || [];
    }, "toArray"), only: /* @__PURE__ */ __name(function(a) {
      if (!O(a)) throw Error("React.Children.only expected to receive a single React element child.");
      return a;
    }, "only") };
    exports.Component = E;
    exports.Fragment = p;
    exports.Profiler = r;
    exports.PureComponent = G;
    exports.StrictMode = q;
    exports.Suspense = w;
    exports.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED = W;
    exports.act = X;
    exports.cloneElement = function(a, b, e) {
      if (null === a || void 0 === a) throw Error("React.cloneElement(...): The argument must be a React element, but you passed " + a + ".");
      var d = C({}, a.props), c = a.key, k = a.ref, h = a._owner;
      if (null != b) {
        void 0 !== b.ref && (k = b.ref, h = K.current);
        void 0 !== b.key && (c = "" + b.key);
        if (a.type && a.type.defaultProps) var g = a.type.defaultProps;
        for (f in b) J.call(b, f) && !L.hasOwnProperty(f) && (d[f] = void 0 === b[f] && void 0 !== g ? g[f] : b[f]);
      }
      var f = arguments.length - 2;
      if (1 === f) d.children = e;
      else if (1 < f) {
        g = Array(f);
        for (var m = 0; m < f; m++) g[m] = arguments[m + 2];
        d.children = g;
      }
      return { $$typeof: l, type: a.type, key: c, ref: k, props: d, _owner: h };
    };
    exports.createContext = function(a) {
      a = { $$typeof: u, _currentValue: a, _currentValue2: a, _threadCount: 0, Provider: null, Consumer: null, _defaultValue: null, _globalName: null };
      a.Provider = { $$typeof: t, _context: a };
      return a.Consumer = a;
    };
    exports.createElement = M;
    exports.createFactory = function(a) {
      var b = M.bind(null, a);
      b.type = a;
      return b;
    };
    exports.createRef = function() {
      return { current: null };
    };
    exports.forwardRef = function(a) {
      return { $$typeof: v, render: a };
    };
    exports.isValidElement = O;
    exports.lazy = function(a) {
      return { $$typeof: y, _payload: { _status: -1, _result: a }, _init: T };
    };
    exports.memo = function(a, b) {
      return { $$typeof: x, type: a, compare: void 0 === b ? null : b };
    };
    exports.startTransition = function(a) {
      var b = V.transition;
      V.transition = {};
      try {
        a();
      } finally {
        V.transition = b;
      }
    };
    exports.unstable_act = X;
    exports.useCallback = function(a, b) {
      return U.current.useCallback(a, b);
    };
    exports.useContext = function(a) {
      return U.current.useContext(a);
    };
    exports.useDebugValue = function() {
    };
    exports.useDeferredValue = function(a) {
      return U.current.useDeferredValue(a);
    };
    exports.useEffect = function(a, b) {
      return U.current.useEffect(a, b);
    };
    exports.useId = function() {
      return U.current.useId();
    };
    exports.useImperativeHandle = function(a, b, e) {
      return U.current.useImperativeHandle(a, b, e);
    };
    exports.useInsertionEffect = function(a, b) {
      return U.current.useInsertionEffect(a, b);
    };
    exports.useLayoutEffect = function(a, b) {
      return U.current.useLayoutEffect(a, b);
    };
    exports.useMemo = function(a, b) {
      return U.current.useMemo(a, b);
    };
    exports.useReducer = function(a, b, e) {
      return U.current.useReducer(a, b, e);
    };
    exports.useRef = function(a) {
      return U.current.useRef(a);
    };
    exports.useState = function(a) {
      return U.current.useState(a);
    };
    exports.useSyncExternalStore = function(a, b, e) {
      return U.current.useSyncExternalStore(a, b, e);
    };
    exports.useTransition = function() {
      return U.current.useTransition();
    };
    exports.version = "18.3.1";
  }
});

// node_modules/.pnpm/react@18.3.1/node_modules/react/cjs/react.development.js
var require_react_development = __commonJS({
  "node_modules/.pnpm/react@18.3.1/node_modules/react/cjs/react.development.js"(exports, module) {
    "use strict";
    if (process.env.NODE_ENV !== "production") {
      (function() {
        "use strict";
        if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ !== "undefined" && typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart === "function") {
          __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart(new Error());
        }
        var ReactVersion = "18.3.1";
        var REACT_ELEMENT_TYPE = Symbol.for("react.element");
        var REACT_PORTAL_TYPE = Symbol.for("react.portal");
        var REACT_FRAGMENT_TYPE = Symbol.for("react.fragment");
        var REACT_STRICT_MODE_TYPE = Symbol.for("react.strict_mode");
        var REACT_PROFILER_TYPE = Symbol.for("react.profiler");
        var REACT_PROVIDER_TYPE = Symbol.for("react.provider");
        var REACT_CONTEXT_TYPE = Symbol.for("react.context");
        var REACT_FORWARD_REF_TYPE = Symbol.for("react.forward_ref");
        var REACT_SUSPENSE_TYPE = Symbol.for("react.suspense");
        var REACT_SUSPENSE_LIST_TYPE = Symbol.for("react.suspense_list");
        var REACT_MEMO_TYPE = Symbol.for("react.memo");
        var REACT_LAZY_TYPE = Symbol.for("react.lazy");
        var REACT_OFFSCREEN_TYPE = Symbol.for("react.offscreen");
        var MAYBE_ITERATOR_SYMBOL = Symbol.iterator;
        var FAUX_ITERATOR_SYMBOL = "@@iterator";
        function getIteratorFn(maybeIterable) {
          if (maybeIterable === null || typeof maybeIterable !== "object") {
            return null;
          }
          var maybeIterator = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable[FAUX_ITERATOR_SYMBOL];
          if (typeof maybeIterator === "function") {
            return maybeIterator;
          }
          return null;
        }
        __name(getIteratorFn, "getIteratorFn");
        var ReactCurrentDispatcher = {
          /**
           * @internal
           * @type {ReactComponent}
           */
          current: null
        };
        var ReactCurrentBatchConfig = {
          transition: null
        };
        var ReactCurrentActQueue = {
          current: null,
          // Used to reproduce behavior of `batchedUpdates` in legacy mode.
          isBatchingLegacy: false,
          didScheduleLegacyUpdate: false
        };
        var ReactCurrentOwner = {
          /**
           * @internal
           * @type {ReactComponent}
           */
          current: null
        };
        var ReactDebugCurrentFrame = {};
        var currentExtraStackFrame = null;
        function setExtraStackFrame(stack) {
          {
            currentExtraStackFrame = stack;
          }
        }
        __name(setExtraStackFrame, "setExtraStackFrame");
        {
          ReactDebugCurrentFrame.setExtraStackFrame = function(stack) {
            {
              currentExtraStackFrame = stack;
            }
          };
          ReactDebugCurrentFrame.getCurrentStack = null;
          ReactDebugCurrentFrame.getStackAddendum = function() {
            var stack = "";
            if (currentExtraStackFrame) {
              stack += currentExtraStackFrame;
            }
            var impl = ReactDebugCurrentFrame.getCurrentStack;
            if (impl) {
              stack += impl() || "";
            }
            return stack;
          };
        }
        var enableScopeAPI = false;
        var enableCacheElement = false;
        var enableTransitionTracing = false;
        var enableLegacyHidden = false;
        var enableDebugTracing = false;
        var ReactSharedInternals = {
          ReactCurrentDispatcher,
          ReactCurrentBatchConfig,
          ReactCurrentOwner
        };
        {
          ReactSharedInternals.ReactDebugCurrentFrame = ReactDebugCurrentFrame;
          ReactSharedInternals.ReactCurrentActQueue = ReactCurrentActQueue;
        }
        function warn(format) {
          {
            {
              for (var _len = arguments.length, args = new Array(_len > 1 ? _len - 1 : 0), _key = 1; _key < _len; _key++) {
                args[_key - 1] = arguments[_key];
              }
              printWarning("warn", format, args);
            }
          }
        }
        __name(warn, "warn");
        function error(format) {
          {
            {
              for (var _len2 = arguments.length, args = new Array(_len2 > 1 ? _len2 - 1 : 0), _key2 = 1; _key2 < _len2; _key2++) {
                args[_key2 - 1] = arguments[_key2];
              }
              printWarning("error", format, args);
            }
          }
        }
        __name(error, "error");
        function printWarning(level, format, args) {
          {
            var ReactDebugCurrentFrame2 = ReactSharedInternals.ReactDebugCurrentFrame;
            var stack = ReactDebugCurrentFrame2.getStackAddendum();
            if (stack !== "") {
              format += "%s";
              args = args.concat([stack]);
            }
            var argsWithFormat = args.map(function(item) {
              return String(item);
            });
            argsWithFormat.unshift("Warning: " + format);
            Function.prototype.apply.call(console[level], console, argsWithFormat);
          }
        }
        __name(printWarning, "printWarning");
        var didWarnStateUpdateForUnmountedComponent = {};
        function warnNoop(publicInstance, callerName) {
          {
            var _constructor = publicInstance.constructor;
            var componentName = _constructor && (_constructor.displayName || _constructor.name) || "ReactClass";
            var warningKey = componentName + "." + callerName;
            if (didWarnStateUpdateForUnmountedComponent[warningKey]) {
              return;
            }
            error("Can't call %s on a component that is not yet mounted. This is a no-op, but it might indicate a bug in your application. Instead, assign to `this.state` directly or define a `state = {};` class property with the desired state in the %s component.", callerName, componentName);
            didWarnStateUpdateForUnmountedComponent[warningKey] = true;
          }
        }
        __name(warnNoop, "warnNoop");
        var ReactNoopUpdateQueue = {
          /**
           * Checks whether or not this composite component is mounted.
           * @param {ReactClass} publicInstance The instance we want to test.
           * @return {boolean} True if mounted, false otherwise.
           * @protected
           * @final
           */
          isMounted: /* @__PURE__ */ __name(function(publicInstance) {
            return false;
          }, "isMounted"),
          /**
           * Forces an update. This should only be invoked when it is known with
           * certainty that we are **not** in a DOM transaction.
           *
           * You may want to call this when you know that some deeper aspect of the
           * component's state has changed but `setState` was not called.
           *
           * This will not invoke `shouldComponentUpdate`, but it will invoke
           * `componentWillUpdate` and `componentDidUpdate`.
           *
           * @param {ReactClass} publicInstance The instance that should rerender.
           * @param {?function} callback Called after component is updated.
           * @param {?string} callerName name of the calling function in the public API.
           * @internal
           */
          enqueueForceUpdate: /* @__PURE__ */ __name(function(publicInstance, callback, callerName) {
            warnNoop(publicInstance, "forceUpdate");
          }, "enqueueForceUpdate"),
          /**
           * Replaces all of the state. Always use this or `setState` to mutate state.
           * You should treat `this.state` as immutable.
           *
           * There is no guarantee that `this.state` will be immediately updated, so
           * accessing `this.state` after calling this method may return the old value.
           *
           * @param {ReactClass} publicInstance The instance that should rerender.
           * @param {object} completeState Next state.
           * @param {?function} callback Called after component is updated.
           * @param {?string} callerName name of the calling function in the public API.
           * @internal
           */
          enqueueReplaceState: /* @__PURE__ */ __name(function(publicInstance, completeState, callback, callerName) {
            warnNoop(publicInstance, "replaceState");
          }, "enqueueReplaceState"),
          /**
           * Sets a subset of the state. This only exists because _pendingState is
           * internal. This provides a merging strategy that is not available to deep
           * properties which is confusing. TODO: Expose pendingState or don't use it
           * during the merge.
           *
           * @param {ReactClass} publicInstance The instance that should rerender.
           * @param {object} partialState Next partial state to be merged with state.
           * @param {?function} callback Called after component is updated.
           * @param {?string} Name of the calling function in the public API.
           * @internal
           */
          enqueueSetState: /* @__PURE__ */ __name(function(publicInstance, partialState, callback, callerName) {
            warnNoop(publicInstance, "setState");
          }, "enqueueSetState")
        };
        var assign = Object.assign;
        var emptyObject = {};
        {
          Object.freeze(emptyObject);
        }
        function Component(props, context, updater) {
          this.props = props;
          this.context = context;
          this.refs = emptyObject;
          this.updater = updater || ReactNoopUpdateQueue;
        }
        __name(Component, "Component");
        Component.prototype.isReactComponent = {};
        Component.prototype.setState = function(partialState, callback) {
          if (typeof partialState !== "object" && typeof partialState !== "function" && partialState != null) {
            throw new Error("setState(...): takes an object of state variables to update or a function which returns an object of state variables.");
          }
          this.updater.enqueueSetState(this, partialState, callback, "setState");
        };
        Component.prototype.forceUpdate = function(callback) {
          this.updater.enqueueForceUpdate(this, callback, "forceUpdate");
        };
        {
          var deprecatedAPIs = {
            isMounted: ["isMounted", "Instead, make sure to clean up subscriptions and pending requests in componentWillUnmount to prevent memory leaks."],
            replaceState: ["replaceState", "Refactor your code to use setState instead (see https://github.com/facebook/react/issues/3236)."]
          };
          var defineDeprecationWarning = /* @__PURE__ */ __name(function(methodName, info) {
            Object.defineProperty(Component.prototype, methodName, {
              get: /* @__PURE__ */ __name(function() {
                warn("%s(...) is deprecated in plain JavaScript React classes. %s", info[0], info[1]);
                return void 0;
              }, "get")
            });
          }, "defineDeprecationWarning");
          for (var fnName in deprecatedAPIs) {
            if (deprecatedAPIs.hasOwnProperty(fnName)) {
              defineDeprecationWarning(fnName, deprecatedAPIs[fnName]);
            }
          }
        }
        function ComponentDummy() {
        }
        __name(ComponentDummy, "ComponentDummy");
        ComponentDummy.prototype = Component.prototype;
        function PureComponent(props, context, updater) {
          this.props = props;
          this.context = context;
          this.refs = emptyObject;
          this.updater = updater || ReactNoopUpdateQueue;
        }
        __name(PureComponent, "PureComponent");
        var pureComponentPrototype = PureComponent.prototype = new ComponentDummy();
        pureComponentPrototype.constructor = PureComponent;
        assign(pureComponentPrototype, Component.prototype);
        pureComponentPrototype.isPureReactComponent = true;
        function createRef() {
          var refObject = {
            current: null
          };
          {
            Object.seal(refObject);
          }
          return refObject;
        }
        __name(createRef, "createRef");
        var isArrayImpl = Array.isArray;
        function isArray(a) {
          return isArrayImpl(a);
        }
        __name(isArray, "isArray");
        function typeName(value) {
          {
            var hasToStringTag = typeof Symbol === "function" && Symbol.toStringTag;
            var type = hasToStringTag && value[Symbol.toStringTag] || value.constructor.name || "Object";
            return type;
          }
        }
        __name(typeName, "typeName");
        function willCoercionThrow(value) {
          {
            try {
              testStringCoercion(value);
              return false;
            } catch (e) {
              return true;
            }
          }
        }
        __name(willCoercionThrow, "willCoercionThrow");
        function testStringCoercion(value) {
          return "" + value;
        }
        __name(testStringCoercion, "testStringCoercion");
        function checkKeyStringCoercion(value) {
          {
            if (willCoercionThrow(value)) {
              error("The provided key is an unsupported type %s. This value must be coerced to a string before before using it here.", typeName(value));
              return testStringCoercion(value);
            }
          }
        }
        __name(checkKeyStringCoercion, "checkKeyStringCoercion");
        function getWrappedName(outerType, innerType, wrapperName) {
          var displayName = outerType.displayName;
          if (displayName) {
            return displayName;
          }
          var functionName = innerType.displayName || innerType.name || "";
          return functionName !== "" ? wrapperName + "(" + functionName + ")" : wrapperName;
        }
        __name(getWrappedName, "getWrappedName");
        function getContextName(type) {
          return type.displayName || "Context";
        }
        __name(getContextName, "getContextName");
        function getComponentNameFromType(type) {
          if (type == null) {
            return null;
          }
          {
            if (typeof type.tag === "number") {
              error("Received an unexpected object in getComponentNameFromType(). This is likely a bug in React. Please file an issue.");
            }
          }
          if (typeof type === "function") {
            return type.displayName || type.name || null;
          }
          if (typeof type === "string") {
            return type;
          }
          switch (type) {
            case REACT_FRAGMENT_TYPE:
              return "Fragment";
            case REACT_PORTAL_TYPE:
              return "Portal";
            case REACT_PROFILER_TYPE:
              return "Profiler";
            case REACT_STRICT_MODE_TYPE:
              return "StrictMode";
            case REACT_SUSPENSE_TYPE:
              return "Suspense";
            case REACT_SUSPENSE_LIST_TYPE:
              return "SuspenseList";
          }
          if (typeof type === "object") {
            switch (type.$$typeof) {
              case REACT_CONTEXT_TYPE:
                var context = type;
                return getContextName(context) + ".Consumer";
              case REACT_PROVIDER_TYPE:
                var provider = type;
                return getContextName(provider._context) + ".Provider";
              case REACT_FORWARD_REF_TYPE:
                return getWrappedName(type, type.render, "ForwardRef");
              case REACT_MEMO_TYPE:
                var outerName = type.displayName || null;
                if (outerName !== null) {
                  return outerName;
                }
                return getComponentNameFromType(type.type) || "Memo";
              case REACT_LAZY_TYPE: {
                var lazyComponent = type;
                var payload = lazyComponent._payload;
                var init = lazyComponent._init;
                try {
                  return getComponentNameFromType(init(payload));
                } catch (x) {
                  return null;
                }
              }
            }
          }
          return null;
        }
        __name(getComponentNameFromType, "getComponentNameFromType");
        var hasOwnProperty = Object.prototype.hasOwnProperty;
        var RESERVED_PROPS = {
          key: true,
          ref: true,
          __self: true,
          __source: true
        };
        var specialPropKeyWarningShown, specialPropRefWarningShown, didWarnAboutStringRefs;
        {
          didWarnAboutStringRefs = {};
        }
        function hasValidRef(config) {
          {
            if (hasOwnProperty.call(config, "ref")) {
              var getter = Object.getOwnPropertyDescriptor(config, "ref").get;
              if (getter && getter.isReactWarning) {
                return false;
              }
            }
          }
          return config.ref !== void 0;
        }
        __name(hasValidRef, "hasValidRef");
        function hasValidKey(config) {
          {
            if (hasOwnProperty.call(config, "key")) {
              var getter = Object.getOwnPropertyDescriptor(config, "key").get;
              if (getter && getter.isReactWarning) {
                return false;
              }
            }
          }
          return config.key !== void 0;
        }
        __name(hasValidKey, "hasValidKey");
        function defineKeyPropWarningGetter(props, displayName) {
          var warnAboutAccessingKey = /* @__PURE__ */ __name(function() {
            {
              if (!specialPropKeyWarningShown) {
                specialPropKeyWarningShown = true;
                error("%s: `key` is not a prop. Trying to access it will result in `undefined` being returned. If you need to access the same value within the child component, you should pass it as a different prop. (https://reactjs.org/link/special-props)", displayName);
              }
            }
          }, "warnAboutAccessingKey");
          warnAboutAccessingKey.isReactWarning = true;
          Object.defineProperty(props, "key", {
            get: warnAboutAccessingKey,
            configurable: true
          });
        }
        __name(defineKeyPropWarningGetter, "defineKeyPropWarningGetter");
        function defineRefPropWarningGetter(props, displayName) {
          var warnAboutAccessingRef = /* @__PURE__ */ __name(function() {
            {
              if (!specialPropRefWarningShown) {
                specialPropRefWarningShown = true;
                error("%s: `ref` is not a prop. Trying to access it will result in `undefined` being returned. If you need to access the same value within the child component, you should pass it as a different prop. (https://reactjs.org/link/special-props)", displayName);
              }
            }
          }, "warnAboutAccessingRef");
          warnAboutAccessingRef.isReactWarning = true;
          Object.defineProperty(props, "ref", {
            get: warnAboutAccessingRef,
            configurable: true
          });
        }
        __name(defineRefPropWarningGetter, "defineRefPropWarningGetter");
        function warnIfStringRefCannotBeAutoConverted(config) {
          {
            if (typeof config.ref === "string" && ReactCurrentOwner.current && config.__self && ReactCurrentOwner.current.stateNode !== config.__self) {
              var componentName = getComponentNameFromType(ReactCurrentOwner.current.type);
              if (!didWarnAboutStringRefs[componentName]) {
                error('Component "%s" contains the string ref "%s". Support for string refs will be removed in a future major release. This case cannot be automatically converted to an arrow function. We ask you to manually fix this case by using useRef() or createRef() instead. Learn more about using refs safely here: https://reactjs.org/link/strict-mode-string-ref', componentName, config.ref);
                didWarnAboutStringRefs[componentName] = true;
              }
            }
          }
        }
        __name(warnIfStringRefCannotBeAutoConverted, "warnIfStringRefCannotBeAutoConverted");
        var ReactElement = /* @__PURE__ */ __name(function(type, key, ref, self, source, owner, props) {
          var element = {
            // This tag allows us to uniquely identify this as a React Element
            $$typeof: REACT_ELEMENT_TYPE,
            // Built-in properties that belong on the element
            type,
            key,
            ref,
            props,
            // Record the component responsible for creating this element.
            _owner: owner
          };
          {
            element._store = {};
            Object.defineProperty(element._store, "validated", {
              configurable: false,
              enumerable: false,
              writable: true,
              value: false
            });
            Object.defineProperty(element, "_self", {
              configurable: false,
              enumerable: false,
              writable: false,
              value: self
            });
            Object.defineProperty(element, "_source", {
              configurable: false,
              enumerable: false,
              writable: false,
              value: source
            });
            if (Object.freeze) {
              Object.freeze(element.props);
              Object.freeze(element);
            }
          }
          return element;
        }, "ReactElement");
        function createElement(type, config, children) {
          var propName;
          var props = {};
          var key = null;
          var ref = null;
          var self = null;
          var source = null;
          if (config != null) {
            if (hasValidRef(config)) {
              ref = config.ref;
              {
                warnIfStringRefCannotBeAutoConverted(config);
              }
            }
            if (hasValidKey(config)) {
              {
                checkKeyStringCoercion(config.key);
              }
              key = "" + config.key;
            }
            self = config.__self === void 0 ? null : config.__self;
            source = config.__source === void 0 ? null : config.__source;
            for (propName in config) {
              if (hasOwnProperty.call(config, propName) && !RESERVED_PROPS.hasOwnProperty(propName)) {
                props[propName] = config[propName];
              }
            }
          }
          var childrenLength = arguments.length - 2;
          if (childrenLength === 1) {
            props.children = children;
          } else if (childrenLength > 1) {
            var childArray = Array(childrenLength);
            for (var i = 0; i < childrenLength; i++) {
              childArray[i] = arguments[i + 2];
            }
            {
              if (Object.freeze) {
                Object.freeze(childArray);
              }
            }
            props.children = childArray;
          }
          if (type && type.defaultProps) {
            var defaultProps = type.defaultProps;
            for (propName in defaultProps) {
              if (props[propName] === void 0) {
                props[propName] = defaultProps[propName];
              }
            }
          }
          {
            if (key || ref) {
              var displayName = typeof type === "function" ? type.displayName || type.name || "Unknown" : type;
              if (key) {
                defineKeyPropWarningGetter(props, displayName);
              }
              if (ref) {
                defineRefPropWarningGetter(props, displayName);
              }
            }
          }
          return ReactElement(type, key, ref, self, source, ReactCurrentOwner.current, props);
        }
        __name(createElement, "createElement");
        function cloneAndReplaceKey(oldElement, newKey) {
          var newElement = ReactElement(oldElement.type, newKey, oldElement.ref, oldElement._self, oldElement._source, oldElement._owner, oldElement.props);
          return newElement;
        }
        __name(cloneAndReplaceKey, "cloneAndReplaceKey");
        function cloneElement(element, config, children) {
          if (element === null || element === void 0) {
            throw new Error("React.cloneElement(...): The argument must be a React element, but you passed " + element + ".");
          }
          var propName;
          var props = assign({}, element.props);
          var key = element.key;
          var ref = element.ref;
          var self = element._self;
          var source = element._source;
          var owner = element._owner;
          if (config != null) {
            if (hasValidRef(config)) {
              ref = config.ref;
              owner = ReactCurrentOwner.current;
            }
            if (hasValidKey(config)) {
              {
                checkKeyStringCoercion(config.key);
              }
              key = "" + config.key;
            }
            var defaultProps;
            if (element.type && element.type.defaultProps) {
              defaultProps = element.type.defaultProps;
            }
            for (propName in config) {
              if (hasOwnProperty.call(config, propName) && !RESERVED_PROPS.hasOwnProperty(propName)) {
                if (config[propName] === void 0 && defaultProps !== void 0) {
                  props[propName] = defaultProps[propName];
                } else {
                  props[propName] = config[propName];
                }
              }
            }
          }
          var childrenLength = arguments.length - 2;
          if (childrenLength === 1) {
            props.children = children;
          } else if (childrenLength > 1) {
            var childArray = Array(childrenLength);
            for (var i = 0; i < childrenLength; i++) {
              childArray[i] = arguments[i + 2];
            }
            props.children = childArray;
          }
          return ReactElement(element.type, key, ref, self, source, owner, props);
        }
        __name(cloneElement, "cloneElement");
        function isValidElement(object3) {
          return typeof object3 === "object" && object3 !== null && object3.$$typeof === REACT_ELEMENT_TYPE;
        }
        __name(isValidElement, "isValidElement");
        var SEPARATOR = ".";
        var SUBSEPARATOR = ":";
        function escape(key) {
          var escapeRegex = /[=:]/g;
          var escaperLookup = {
            "=": "=0",
            ":": "=2"
          };
          var escapedString = key.replace(escapeRegex, function(match) {
            return escaperLookup[match];
          });
          return "$" + escapedString;
        }
        __name(escape, "escape");
        var didWarnAboutMaps = false;
        var userProvidedKeyEscapeRegex = /\/+/g;
        function escapeUserProvidedKey(text2) {
          return text2.replace(userProvidedKeyEscapeRegex, "$&/");
        }
        __name(escapeUserProvidedKey, "escapeUserProvidedKey");
        function getElementKey(element, index) {
          if (typeof element === "object" && element !== null && element.key != null) {
            {
              checkKeyStringCoercion(element.key);
            }
            return escape("" + element.key);
          }
          return index.toString(36);
        }
        __name(getElementKey, "getElementKey");
        function mapIntoArray(children, array, escapedPrefix, nameSoFar, callback) {
          var type = typeof children;
          if (type === "undefined" || type === "boolean") {
            children = null;
          }
          var invokeCallback = false;
          if (children === null) {
            invokeCallback = true;
          } else {
            switch (type) {
              case "string":
              case "number":
                invokeCallback = true;
                break;
              case "object":
                switch (children.$$typeof) {
                  case REACT_ELEMENT_TYPE:
                  case REACT_PORTAL_TYPE:
                    invokeCallback = true;
                }
            }
          }
          if (invokeCallback) {
            var _child = children;
            var mappedChild = callback(_child);
            var childKey = nameSoFar === "" ? SEPARATOR + getElementKey(_child, 0) : nameSoFar;
            if (isArray(mappedChild)) {
              var escapedChildKey = "";
              if (childKey != null) {
                escapedChildKey = escapeUserProvidedKey(childKey) + "/";
              }
              mapIntoArray(mappedChild, array, escapedChildKey, "", function(c) {
                return c;
              });
            } else if (mappedChild != null) {
              if (isValidElement(mappedChild)) {
                {
                  if (mappedChild.key && (!_child || _child.key !== mappedChild.key)) {
                    checkKeyStringCoercion(mappedChild.key);
                  }
                }
                mappedChild = cloneAndReplaceKey(
                  mappedChild,
                  // Keep both the (mapped) and old keys if they differ, just as
                  // traverseAllChildren used to do for objects as children
                  escapedPrefix + // $FlowFixMe Flow incorrectly thinks React.Portal doesn't have a key
                  (mappedChild.key && (!_child || _child.key !== mappedChild.key) ? (
                    // $FlowFixMe Flow incorrectly thinks existing element's key can be a number
                    // eslint-disable-next-line react-internal/safe-string-coercion
                    escapeUserProvidedKey("" + mappedChild.key) + "/"
                  ) : "") + childKey
                );
              }
              array.push(mappedChild);
            }
            return 1;
          }
          var child;
          var nextName;
          var subtreeCount = 0;
          var nextNamePrefix = nameSoFar === "" ? SEPARATOR : nameSoFar + SUBSEPARATOR;
          if (isArray(children)) {
            for (var i = 0; i < children.length; i++) {
              child = children[i];
              nextName = nextNamePrefix + getElementKey(child, i);
              subtreeCount += mapIntoArray(child, array, escapedPrefix, nextName, callback);
            }
          } else {
            var iteratorFn = getIteratorFn(children);
            if (typeof iteratorFn === "function") {
              var iterableChildren = children;
              {
                if (iteratorFn === iterableChildren.entries) {
                  if (!didWarnAboutMaps) {
                    warn("Using Maps as children is not supported. Use an array of keyed ReactElements instead.");
                  }
                  didWarnAboutMaps = true;
                }
              }
              var iterator = iteratorFn.call(iterableChildren);
              var step;
              var ii = 0;
              while (!(step = iterator.next()).done) {
                child = step.value;
                nextName = nextNamePrefix + getElementKey(child, ii++);
                subtreeCount += mapIntoArray(child, array, escapedPrefix, nextName, callback);
              }
            } else if (type === "object") {
              var childrenString = String(children);
              throw new Error("Objects are not valid as a React child (found: " + (childrenString === "[object Object]" ? "object with keys {" + Object.keys(children).join(", ") + "}" : childrenString) + "). If you meant to render a collection of children, use an array instead.");
            }
          }
          return subtreeCount;
        }
        __name(mapIntoArray, "mapIntoArray");
        function mapChildren(children, func, context) {
          if (children == null) {
            return children;
          }
          var result = [];
          var count = 0;
          mapIntoArray(children, result, "", "", function(child) {
            return func.call(context, child, count++);
          });
          return result;
        }
        __name(mapChildren, "mapChildren");
        function countChildren(children) {
          var n = 0;
          mapChildren(children, function() {
            n++;
          });
          return n;
        }
        __name(countChildren, "countChildren");
        function forEachChildren(children, forEachFunc, forEachContext) {
          mapChildren(children, function() {
            forEachFunc.apply(this, arguments);
          }, forEachContext);
        }
        __name(forEachChildren, "forEachChildren");
        function toArray(children) {
          return mapChildren(children, function(child) {
            return child;
          }) || [];
        }
        __name(toArray, "toArray");
        function onlyChild(children) {
          if (!isValidElement(children)) {
            throw new Error("React.Children.only expected to receive a single React element child.");
          }
          return children;
        }
        __name(onlyChild, "onlyChild");
        function createContext(defaultValue) {
          var context = {
            $$typeof: REACT_CONTEXT_TYPE,
            // As a workaround to support multiple concurrent renderers, we categorize
            // some renderers as primary and others as secondary. We only expect
            // there to be two concurrent renderers at most: React Native (primary) and
            // Fabric (secondary); React DOM (primary) and React ART (secondary).
            // Secondary renderers store their context values on separate fields.
            _currentValue: defaultValue,
            _currentValue2: defaultValue,
            // Used to track how many concurrent renderers this context currently
            // supports within in a single renderer. Such as parallel server rendering.
            _threadCount: 0,
            // These are circular
            Provider: null,
            Consumer: null,
            // Add these to use same hidden class in VM as ServerContext
            _defaultValue: null,
            _globalName: null
          };
          context.Provider = {
            $$typeof: REACT_PROVIDER_TYPE,
            _context: context
          };
          var hasWarnedAboutUsingNestedContextConsumers = false;
          var hasWarnedAboutUsingConsumerProvider = false;
          var hasWarnedAboutDisplayNameOnConsumer = false;
          {
            var Consumer = {
              $$typeof: REACT_CONTEXT_TYPE,
              _context: context
            };
            Object.defineProperties(Consumer, {
              Provider: {
                get: /* @__PURE__ */ __name(function() {
                  if (!hasWarnedAboutUsingConsumerProvider) {
                    hasWarnedAboutUsingConsumerProvider = true;
                    error("Rendering <Context.Consumer.Provider> is not supported and will be removed in a future major release. Did you mean to render <Context.Provider> instead?");
                  }
                  return context.Provider;
                }, "get"),
                set: /* @__PURE__ */ __name(function(_Provider) {
                  context.Provider = _Provider;
                }, "set")
              },
              _currentValue: {
                get: /* @__PURE__ */ __name(function() {
                  return context._currentValue;
                }, "get"),
                set: /* @__PURE__ */ __name(function(_currentValue) {
                  context._currentValue = _currentValue;
                }, "set")
              },
              _currentValue2: {
                get: /* @__PURE__ */ __name(function() {
                  return context._currentValue2;
                }, "get"),
                set: /* @__PURE__ */ __name(function(_currentValue2) {
                  context._currentValue2 = _currentValue2;
                }, "set")
              },
              _threadCount: {
                get: /* @__PURE__ */ __name(function() {
                  return context._threadCount;
                }, "get"),
                set: /* @__PURE__ */ __name(function(_threadCount) {
                  context._threadCount = _threadCount;
                }, "set")
              },
              Consumer: {
                get: /* @__PURE__ */ __name(function() {
                  if (!hasWarnedAboutUsingNestedContextConsumers) {
                    hasWarnedAboutUsingNestedContextConsumers = true;
                    error("Rendering <Context.Consumer.Consumer> is not supported and will be removed in a future major release. Did you mean to render <Context.Consumer> instead?");
                  }
                  return context.Consumer;
                }, "get")
              },
              displayName: {
                get: /* @__PURE__ */ __name(function() {
                  return context.displayName;
                }, "get"),
                set: /* @__PURE__ */ __name(function(displayName) {
                  if (!hasWarnedAboutDisplayNameOnConsumer) {
                    warn("Setting `displayName` on Context.Consumer has no effect. You should set it directly on the context with Context.displayName = '%s'.", displayName);
                    hasWarnedAboutDisplayNameOnConsumer = true;
                  }
                }, "set")
              }
            });
            context.Consumer = Consumer;
          }
          {
            context._currentRenderer = null;
            context._currentRenderer2 = null;
          }
          return context;
        }
        __name(createContext, "createContext");
        var Uninitialized = -1;
        var Pending = 0;
        var Resolved = 1;
        var Rejected = 2;
        function lazyInitializer(payload) {
          if (payload._status === Uninitialized) {
            var ctor = payload._result;
            var thenable = ctor();
            thenable.then(function(moduleObject2) {
              if (payload._status === Pending || payload._status === Uninitialized) {
                var resolved = payload;
                resolved._status = Resolved;
                resolved._result = moduleObject2;
              }
            }, function(error2) {
              if (payload._status === Pending || payload._status === Uninitialized) {
                var rejected = payload;
                rejected._status = Rejected;
                rejected._result = error2;
              }
            });
            if (payload._status === Uninitialized) {
              var pending2 = payload;
              pending2._status = Pending;
              pending2._result = thenable;
            }
          }
          if (payload._status === Resolved) {
            var moduleObject = payload._result;
            {
              if (moduleObject === void 0) {
                error("lazy: Expected the result of a dynamic import() call. Instead received: %s\n\nYour code should look like: \n  const MyComponent = lazy(() => import('./MyComponent'))\n\nDid you accidentally put curly braces around the import?", moduleObject);
              }
            }
            {
              if (!("default" in moduleObject)) {
                error("lazy: Expected the result of a dynamic import() call. Instead received: %s\n\nYour code should look like: \n  const MyComponent = lazy(() => import('./MyComponent'))", moduleObject);
              }
            }
            return moduleObject.default;
          } else {
            throw payload._result;
          }
        }
        __name(lazyInitializer, "lazyInitializer");
        function lazy(ctor) {
          var payload = {
            // We use these fields to store the result.
            _status: Uninitialized,
            _result: ctor
          };
          var lazyType = {
            $$typeof: REACT_LAZY_TYPE,
            _payload: payload,
            _init: lazyInitializer
          };
          {
            var defaultProps;
            var propTypes;
            Object.defineProperties(lazyType, {
              defaultProps: {
                configurable: true,
                get: /* @__PURE__ */ __name(function() {
                  return defaultProps;
                }, "get"),
                set: /* @__PURE__ */ __name(function(newDefaultProps) {
                  error("React.lazy(...): It is not supported to assign `defaultProps` to a lazy component import. Either specify them where the component is defined, or create a wrapping component around it.");
                  defaultProps = newDefaultProps;
                  Object.defineProperty(lazyType, "defaultProps", {
                    enumerable: true
                  });
                }, "set")
              },
              propTypes: {
                configurable: true,
                get: /* @__PURE__ */ __name(function() {
                  return propTypes;
                }, "get"),
                set: /* @__PURE__ */ __name(function(newPropTypes) {
                  error("React.lazy(...): It is not supported to assign `propTypes` to a lazy component import. Either specify them where the component is defined, or create a wrapping component around it.");
                  propTypes = newPropTypes;
                  Object.defineProperty(lazyType, "propTypes", {
                    enumerable: true
                  });
                }, "set")
              }
            });
          }
          return lazyType;
        }
        __name(lazy, "lazy");
        function forwardRef(render) {
          {
            if (render != null && render.$$typeof === REACT_MEMO_TYPE) {
              error("forwardRef requires a render function but received a `memo` component. Instead of forwardRef(memo(...)), use memo(forwardRef(...)).");
            } else if (typeof render !== "function") {
              error("forwardRef requires a render function but was given %s.", render === null ? "null" : typeof render);
            } else {
              if (render.length !== 0 && render.length !== 2) {
                error("forwardRef render functions accept exactly two parameters: props and ref. %s", render.length === 1 ? "Did you forget to use the ref parameter?" : "Any additional parameter will be undefined.");
              }
            }
            if (render != null) {
              if (render.defaultProps != null || render.propTypes != null) {
                error("forwardRef render functions do not support propTypes or defaultProps. Did you accidentally pass a React component?");
              }
            }
          }
          var elementType = {
            $$typeof: REACT_FORWARD_REF_TYPE,
            render
          };
          {
            var ownName;
            Object.defineProperty(elementType, "displayName", {
              enumerable: false,
              configurable: true,
              get: /* @__PURE__ */ __name(function() {
                return ownName;
              }, "get"),
              set: /* @__PURE__ */ __name(function(name) {
                ownName = name;
                if (!render.name && !render.displayName) {
                  render.displayName = name;
                }
              }, "set")
            });
          }
          return elementType;
        }
        __name(forwardRef, "forwardRef");
        var REACT_MODULE_REFERENCE;
        {
          REACT_MODULE_REFERENCE = Symbol.for("react.module.reference");
        }
        function isValidElementType(type) {
          if (typeof type === "string" || typeof type === "function") {
            return true;
          }
          if (type === REACT_FRAGMENT_TYPE || type === REACT_PROFILER_TYPE || enableDebugTracing || type === REACT_STRICT_MODE_TYPE || type === REACT_SUSPENSE_TYPE || type === REACT_SUSPENSE_LIST_TYPE || enableLegacyHidden || type === REACT_OFFSCREEN_TYPE || enableScopeAPI || enableCacheElement || enableTransitionTracing) {
            return true;
          }
          if (typeof type === "object" && type !== null) {
            if (type.$$typeof === REACT_LAZY_TYPE || type.$$typeof === REACT_MEMO_TYPE || type.$$typeof === REACT_PROVIDER_TYPE || type.$$typeof === REACT_CONTEXT_TYPE || type.$$typeof === REACT_FORWARD_REF_TYPE || // This needs to include all possible module reference object
            // types supported by any Flight configuration anywhere since
            // we don't know which Flight build this will end up being used
            // with.
            type.$$typeof === REACT_MODULE_REFERENCE || type.getModuleId !== void 0) {
              return true;
            }
          }
          return false;
        }
        __name(isValidElementType, "isValidElementType");
        function memo(type, compare) {
          {
            if (!isValidElementType(type)) {
              error("memo: The first argument must be a component. Instead received: %s", type === null ? "null" : typeof type);
            }
          }
          var elementType = {
            $$typeof: REACT_MEMO_TYPE,
            type,
            compare: compare === void 0 ? null : compare
          };
          {
            var ownName;
            Object.defineProperty(elementType, "displayName", {
              enumerable: false,
              configurable: true,
              get: /* @__PURE__ */ __name(function() {
                return ownName;
              }, "get"),
              set: /* @__PURE__ */ __name(function(name) {
                ownName = name;
                if (!type.name && !type.displayName) {
                  type.displayName = name;
                }
              }, "set")
            });
          }
          return elementType;
        }
        __name(memo, "memo");
        function resolveDispatcher() {
          var dispatcher = ReactCurrentDispatcher.current;
          {
            if (dispatcher === null) {
              error("Invalid hook call. Hooks can only be called inside of the body of a function component. This could happen for one of the following reasons:\n1. You might have mismatching versions of React and the renderer (such as React DOM)\n2. You might be breaking the Rules of Hooks\n3. You might have more than one copy of React in the same app\nSee https://reactjs.org/link/invalid-hook-call for tips about how to debug and fix this problem.");
            }
          }
          return dispatcher;
        }
        __name(resolveDispatcher, "resolveDispatcher");
        function useContext(Context) {
          var dispatcher = resolveDispatcher();
          {
            if (Context._context !== void 0) {
              var realContext = Context._context;
              if (realContext.Consumer === Context) {
                error("Calling useContext(Context.Consumer) is not supported, may cause bugs, and will be removed in a future major release. Did you mean to call useContext(Context) instead?");
              } else if (realContext.Provider === Context) {
                error("Calling useContext(Context.Provider) is not supported. Did you mean to call useContext(Context) instead?");
              }
            }
          }
          return dispatcher.useContext(Context);
        }
        __name(useContext, "useContext");
        function useState2(initialState) {
          var dispatcher = resolveDispatcher();
          return dispatcher.useState(initialState);
        }
        __name(useState2, "useState");
        function useReducer(reducer, initialArg, init) {
          var dispatcher = resolveDispatcher();
          return dispatcher.useReducer(reducer, initialArg, init);
        }
        __name(useReducer, "useReducer");
        function useRef2(initialValue) {
          var dispatcher = resolveDispatcher();
          return dispatcher.useRef(initialValue);
        }
        __name(useRef2, "useRef");
        function useEffect2(create, deps) {
          var dispatcher = resolveDispatcher();
          return dispatcher.useEffect(create, deps);
        }
        __name(useEffect2, "useEffect");
        function useInsertionEffect(create, deps) {
          var dispatcher = resolveDispatcher();
          return dispatcher.useInsertionEffect(create, deps);
        }
        __name(useInsertionEffect, "useInsertionEffect");
        function useLayoutEffect(create, deps) {
          var dispatcher = resolveDispatcher();
          return dispatcher.useLayoutEffect(create, deps);
        }
        __name(useLayoutEffect, "useLayoutEffect");
        function useCallback2(callback, deps) {
          var dispatcher = resolveDispatcher();
          return dispatcher.useCallback(callback, deps);
        }
        __name(useCallback2, "useCallback");
        function useMemo2(create, deps) {
          var dispatcher = resolveDispatcher();
          return dispatcher.useMemo(create, deps);
        }
        __name(useMemo2, "useMemo");
        function useImperativeHandle(ref, create, deps) {
          var dispatcher = resolveDispatcher();
          return dispatcher.useImperativeHandle(ref, create, deps);
        }
        __name(useImperativeHandle, "useImperativeHandle");
        function useDebugValue(value, formatterFn) {
          {
            var dispatcher = resolveDispatcher();
            return dispatcher.useDebugValue(value, formatterFn);
          }
        }
        __name(useDebugValue, "useDebugValue");
        function useTransition() {
          var dispatcher = resolveDispatcher();
          return dispatcher.useTransition();
        }
        __name(useTransition, "useTransition");
        function useDeferredValue(value) {
          var dispatcher = resolveDispatcher();
          return dispatcher.useDeferredValue(value);
        }
        __name(useDeferredValue, "useDeferredValue");
        function useId() {
          var dispatcher = resolveDispatcher();
          return dispatcher.useId();
        }
        __name(useId, "useId");
        function useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot) {
          var dispatcher = resolveDispatcher();
          return dispatcher.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
        }
        __name(useSyncExternalStore, "useSyncExternalStore");
        var disabledDepth = 0;
        var prevLog;
        var prevInfo;
        var prevWarn;
        var prevError;
        var prevGroup;
        var prevGroupCollapsed;
        var prevGroupEnd;
        function disabledLog() {
        }
        __name(disabledLog, "disabledLog");
        disabledLog.__reactDisabledLog = true;
        function disableLogs() {
          {
            if (disabledDepth === 0) {
              prevLog = console.log;
              prevInfo = console.info;
              prevWarn = console.warn;
              prevError = console.error;
              prevGroup = console.group;
              prevGroupCollapsed = console.groupCollapsed;
              prevGroupEnd = console.groupEnd;
              var props = {
                configurable: true,
                enumerable: true,
                value: disabledLog,
                writable: true
              };
              Object.defineProperties(console, {
                info: props,
                log: props,
                warn: props,
                error: props,
                group: props,
                groupCollapsed: props,
                groupEnd: props
              });
            }
            disabledDepth++;
          }
        }
        __name(disableLogs, "disableLogs");
        function reenableLogs() {
          {
            disabledDepth--;
            if (disabledDepth === 0) {
              var props = {
                configurable: true,
                enumerable: true,
                writable: true
              };
              Object.defineProperties(console, {
                log: assign({}, props, {
                  value: prevLog
                }),
                info: assign({}, props, {
                  value: prevInfo
                }),
                warn: assign({}, props, {
                  value: prevWarn
                }),
                error: assign({}, props, {
                  value: prevError
                }),
                group: assign({}, props, {
                  value: prevGroup
                }),
                groupCollapsed: assign({}, props, {
                  value: prevGroupCollapsed
                }),
                groupEnd: assign({}, props, {
                  value: prevGroupEnd
                })
              });
            }
            if (disabledDepth < 0) {
              error("disabledDepth fell below zero. This is a bug in React. Please file an issue.");
            }
          }
        }
        __name(reenableLogs, "reenableLogs");
        var ReactCurrentDispatcher$1 = ReactSharedInternals.ReactCurrentDispatcher;
        var prefix;
        function describeBuiltInComponentFrame(name, source, ownerFn) {
          {
            if (prefix === void 0) {
              try {
                throw Error();
              } catch (x) {
                var match = x.stack.trim().match(/\n( *(at )?)/);
                prefix = match && match[1] || "";
              }
            }
            return "\n" + prefix + name;
          }
        }
        __name(describeBuiltInComponentFrame, "describeBuiltInComponentFrame");
        var reentry = false;
        var componentFrameCache;
        {
          var PossiblyWeakMap = typeof WeakMap === "function" ? WeakMap : Map;
          componentFrameCache = new PossiblyWeakMap();
        }
        function describeNativeComponentFrame(fn, construct) {
          if (!fn || reentry) {
            return "";
          }
          {
            var frame = componentFrameCache.get(fn);
            if (frame !== void 0) {
              return frame;
            }
          }
          var control;
          reentry = true;
          var previousPrepareStackTrace = Error.prepareStackTrace;
          Error.prepareStackTrace = void 0;
          var previousDispatcher;
          {
            previousDispatcher = ReactCurrentDispatcher$1.current;
            ReactCurrentDispatcher$1.current = null;
            disableLogs();
          }
          try {
            if (construct) {
              var Fake = /* @__PURE__ */ __name(function() {
                throw Error();
              }, "Fake");
              Object.defineProperty(Fake.prototype, "props", {
                set: /* @__PURE__ */ __name(function() {
                  throw Error();
                }, "set")
              });
              if (typeof Reflect === "object" && Reflect.construct) {
                try {
                  Reflect.construct(Fake, []);
                } catch (x) {
                  control = x;
                }
                Reflect.construct(fn, [], Fake);
              } else {
                try {
                  Fake.call();
                } catch (x) {
                  control = x;
                }
                fn.call(Fake.prototype);
              }
            } else {
              try {
                throw Error();
              } catch (x) {
                control = x;
              }
              fn();
            }
          } catch (sample) {
            if (sample && control && typeof sample.stack === "string") {
              var sampleLines = sample.stack.split("\n");
              var controlLines = control.stack.split("\n");
              var s = sampleLines.length - 1;
              var c = controlLines.length - 1;
              while (s >= 1 && c >= 0 && sampleLines[s] !== controlLines[c]) {
                c--;
              }
              for (; s >= 1 && c >= 0; s--, c--) {
                if (sampleLines[s] !== controlLines[c]) {
                  if (s !== 1 || c !== 1) {
                    do {
                      s--;
                      c--;
                      if (c < 0 || sampleLines[s] !== controlLines[c]) {
                        var _frame = "\n" + sampleLines[s].replace(" at new ", " at ");
                        if (fn.displayName && _frame.includes("<anonymous>")) {
                          _frame = _frame.replace("<anonymous>", fn.displayName);
                        }
                        {
                          if (typeof fn === "function") {
                            componentFrameCache.set(fn, _frame);
                          }
                        }
                        return _frame;
                      }
                    } while (s >= 1 && c >= 0);
                  }
                  break;
                }
              }
            }
          } finally {
            reentry = false;
            {
              ReactCurrentDispatcher$1.current = previousDispatcher;
              reenableLogs();
            }
            Error.prepareStackTrace = previousPrepareStackTrace;
          }
          var name = fn ? fn.displayName || fn.name : "";
          var syntheticFrame = name ? describeBuiltInComponentFrame(name) : "";
          {
            if (typeof fn === "function") {
              componentFrameCache.set(fn, syntheticFrame);
            }
          }
          return syntheticFrame;
        }
        __name(describeNativeComponentFrame, "describeNativeComponentFrame");
        function describeFunctionComponentFrame(fn, source, ownerFn) {
          {
            return describeNativeComponentFrame(fn, false);
          }
        }
        __name(describeFunctionComponentFrame, "describeFunctionComponentFrame");
        function shouldConstruct(Component2) {
          var prototype = Component2.prototype;
          return !!(prototype && prototype.isReactComponent);
        }
        __name(shouldConstruct, "shouldConstruct");
        function describeUnknownElementTypeFrameInDEV(type, source, ownerFn) {
          if (type == null) {
            return "";
          }
          if (typeof type === "function") {
            {
              return describeNativeComponentFrame(type, shouldConstruct(type));
            }
          }
          if (typeof type === "string") {
            return describeBuiltInComponentFrame(type);
          }
          switch (type) {
            case REACT_SUSPENSE_TYPE:
              return describeBuiltInComponentFrame("Suspense");
            case REACT_SUSPENSE_LIST_TYPE:
              return describeBuiltInComponentFrame("SuspenseList");
          }
          if (typeof type === "object") {
            switch (type.$$typeof) {
              case REACT_FORWARD_REF_TYPE:
                return describeFunctionComponentFrame(type.render);
              case REACT_MEMO_TYPE:
                return describeUnknownElementTypeFrameInDEV(type.type, source, ownerFn);
              case REACT_LAZY_TYPE: {
                var lazyComponent = type;
                var payload = lazyComponent._payload;
                var init = lazyComponent._init;
                try {
                  return describeUnknownElementTypeFrameInDEV(init(payload), source, ownerFn);
                } catch (x) {
                }
              }
            }
          }
          return "";
        }
        __name(describeUnknownElementTypeFrameInDEV, "describeUnknownElementTypeFrameInDEV");
        var loggedTypeFailures = {};
        var ReactDebugCurrentFrame$1 = ReactSharedInternals.ReactDebugCurrentFrame;
        function setCurrentlyValidatingElement(element) {
          {
            if (element) {
              var owner = element._owner;
              var stack = describeUnknownElementTypeFrameInDEV(element.type, element._source, owner ? owner.type : null);
              ReactDebugCurrentFrame$1.setExtraStackFrame(stack);
            } else {
              ReactDebugCurrentFrame$1.setExtraStackFrame(null);
            }
          }
        }
        __name(setCurrentlyValidatingElement, "setCurrentlyValidatingElement");
        function checkPropTypes(typeSpecs, values, location, componentName, element) {
          {
            var has = Function.call.bind(hasOwnProperty);
            for (var typeSpecName in typeSpecs) {
              if (has(typeSpecs, typeSpecName)) {
                var error$1 = void 0;
                try {
                  if (typeof typeSpecs[typeSpecName] !== "function") {
                    var err = Error((componentName || "React class") + ": " + location + " type `" + typeSpecName + "` is invalid; it must be a function, usually from the `prop-types` package, but received `" + typeof typeSpecs[typeSpecName] + "`.This often happens because of typos such as `PropTypes.function` instead of `PropTypes.func`.");
                    err.name = "Invariant Violation";
                    throw err;
                  }
                  error$1 = typeSpecs[typeSpecName](values, typeSpecName, componentName, location, null, "SECRET_DO_NOT_PASS_THIS_OR_YOU_WILL_BE_FIRED");
                } catch (ex) {
                  error$1 = ex;
                }
                if (error$1 && !(error$1 instanceof Error)) {
                  setCurrentlyValidatingElement(element);
                  error("%s: type specification of %s `%s` is invalid; the type checker function must return `null` or an `Error` but returned a %s. You may have forgotten to pass an argument to the type checker creator (arrayOf, instanceOf, objectOf, oneOf, oneOfType, and shape all require an argument).", componentName || "React class", location, typeSpecName, typeof error$1);
                  setCurrentlyValidatingElement(null);
                }
                if (error$1 instanceof Error && !(error$1.message in loggedTypeFailures)) {
                  loggedTypeFailures[error$1.message] = true;
                  setCurrentlyValidatingElement(element);
                  error("Failed %s type: %s", location, error$1.message);
                  setCurrentlyValidatingElement(null);
                }
              }
            }
          }
        }
        __name(checkPropTypes, "checkPropTypes");
        function setCurrentlyValidatingElement$1(element) {
          {
            if (element) {
              var owner = element._owner;
              var stack = describeUnknownElementTypeFrameInDEV(element.type, element._source, owner ? owner.type : null);
              setExtraStackFrame(stack);
            } else {
              setExtraStackFrame(null);
            }
          }
        }
        __name(setCurrentlyValidatingElement$1, "setCurrentlyValidatingElement$1");
        var propTypesMisspellWarningShown;
        {
          propTypesMisspellWarningShown = false;
        }
        function getDeclarationErrorAddendum() {
          if (ReactCurrentOwner.current) {
            var name = getComponentNameFromType(ReactCurrentOwner.current.type);
            if (name) {
              return "\n\nCheck the render method of `" + name + "`.";
            }
          }
          return "";
        }
        __name(getDeclarationErrorAddendum, "getDeclarationErrorAddendum");
        function getSourceInfoErrorAddendum(source) {
          if (source !== void 0) {
            var fileName = source.fileName.replace(/^.*[\\\/]/, "");
            var lineNumber = source.lineNumber;
            return "\n\nCheck your code at " + fileName + ":" + lineNumber + ".";
          }
          return "";
        }
        __name(getSourceInfoErrorAddendum, "getSourceInfoErrorAddendum");
        function getSourceInfoErrorAddendumForProps(elementProps) {
          if (elementProps !== null && elementProps !== void 0) {
            return getSourceInfoErrorAddendum(elementProps.__source);
          }
          return "";
        }
        __name(getSourceInfoErrorAddendumForProps, "getSourceInfoErrorAddendumForProps");
        var ownerHasKeyUseWarning = {};
        function getCurrentComponentErrorInfo(parentType) {
          var info = getDeclarationErrorAddendum();
          if (!info) {
            var parentName = typeof parentType === "string" ? parentType : parentType.displayName || parentType.name;
            if (parentName) {
              info = "\n\nCheck the top-level render call using <" + parentName + ">.";
            }
          }
          return info;
        }
        __name(getCurrentComponentErrorInfo, "getCurrentComponentErrorInfo");
        function validateExplicitKey(element, parentType) {
          if (!element._store || element._store.validated || element.key != null) {
            return;
          }
          element._store.validated = true;
          var currentComponentErrorInfo = getCurrentComponentErrorInfo(parentType);
          if (ownerHasKeyUseWarning[currentComponentErrorInfo]) {
            return;
          }
          ownerHasKeyUseWarning[currentComponentErrorInfo] = true;
          var childOwner = "";
          if (element && element._owner && element._owner !== ReactCurrentOwner.current) {
            childOwner = " It was passed a child from " + getComponentNameFromType(element._owner.type) + ".";
          }
          {
            setCurrentlyValidatingElement$1(element);
            error('Each child in a list should have a unique "key" prop.%s%s See https://reactjs.org/link/warning-keys for more information.', currentComponentErrorInfo, childOwner);
            setCurrentlyValidatingElement$1(null);
          }
        }
        __name(validateExplicitKey, "validateExplicitKey");
        function validateChildKeys(node, parentType) {
          if (typeof node !== "object") {
            return;
          }
          if (isArray(node)) {
            for (var i = 0; i < node.length; i++) {
              var child = node[i];
              if (isValidElement(child)) {
                validateExplicitKey(child, parentType);
              }
            }
          } else if (isValidElement(node)) {
            if (node._store) {
              node._store.validated = true;
            }
          } else if (node) {
            var iteratorFn = getIteratorFn(node);
            if (typeof iteratorFn === "function") {
              if (iteratorFn !== node.entries) {
                var iterator = iteratorFn.call(node);
                var step;
                while (!(step = iterator.next()).done) {
                  if (isValidElement(step.value)) {
                    validateExplicitKey(step.value, parentType);
                  }
                }
              }
            }
          }
        }
        __name(validateChildKeys, "validateChildKeys");
        function validatePropTypes(element) {
          {
            var type = element.type;
            if (type === null || type === void 0 || typeof type === "string") {
              return;
            }
            var propTypes;
            if (typeof type === "function") {
              propTypes = type.propTypes;
            } else if (typeof type === "object" && (type.$$typeof === REACT_FORWARD_REF_TYPE || // Note: Memo only checks outer props here.
            // Inner props are checked in the reconciler.
            type.$$typeof === REACT_MEMO_TYPE)) {
              propTypes = type.propTypes;
            } else {
              return;
            }
            if (propTypes) {
              var name = getComponentNameFromType(type);
              checkPropTypes(propTypes, element.props, "prop", name, element);
            } else if (type.PropTypes !== void 0 && !propTypesMisspellWarningShown) {
              propTypesMisspellWarningShown = true;
              var _name = getComponentNameFromType(type);
              error("Component %s declared `PropTypes` instead of `propTypes`. Did you misspell the property assignment?", _name || "Unknown");
            }
            if (typeof type.getDefaultProps === "function" && !type.getDefaultProps.isReactClassApproved) {
              error("getDefaultProps is only used on classic React.createClass definitions. Use a static property named `defaultProps` instead.");
            }
          }
        }
        __name(validatePropTypes, "validatePropTypes");
        function validateFragmentProps(fragment) {
          {
            var keys = Object.keys(fragment.props);
            for (var i = 0; i < keys.length; i++) {
              var key = keys[i];
              if (key !== "children" && key !== "key") {
                setCurrentlyValidatingElement$1(fragment);
                error("Invalid prop `%s` supplied to `React.Fragment`. React.Fragment can only have `key` and `children` props.", key);
                setCurrentlyValidatingElement$1(null);
                break;
              }
            }
            if (fragment.ref !== null) {
              setCurrentlyValidatingElement$1(fragment);
              error("Invalid attribute `ref` supplied to `React.Fragment`.");
              setCurrentlyValidatingElement$1(null);
            }
          }
        }
        __name(validateFragmentProps, "validateFragmentProps");
        function createElementWithValidation(type, props, children) {
          var validType = isValidElementType(type);
          if (!validType) {
            var info = "";
            if (type === void 0 || typeof type === "object" && type !== null && Object.keys(type).length === 0) {
              info += " You likely forgot to export your component from the file it's defined in, or you might have mixed up default and named imports.";
            }
            var sourceInfo = getSourceInfoErrorAddendumForProps(props);
            if (sourceInfo) {
              info += sourceInfo;
            } else {
              info += getDeclarationErrorAddendum();
            }
            var typeString;
            if (type === null) {
              typeString = "null";
            } else if (isArray(type)) {
              typeString = "array";
            } else if (type !== void 0 && type.$$typeof === REACT_ELEMENT_TYPE) {
              typeString = "<" + (getComponentNameFromType(type.type) || "Unknown") + " />";
              info = " Did you accidentally export a JSX literal instead of a component?";
            } else {
              typeString = typeof type;
            }
            {
              error("React.createElement: type is invalid -- expected a string (for built-in components) or a class/function (for composite components) but got: %s.%s", typeString, info);
            }
          }
          var element = createElement.apply(this, arguments);
          if (element == null) {
            return element;
          }
          if (validType) {
            for (var i = 2; i < arguments.length; i++) {
              validateChildKeys(arguments[i], type);
            }
          }
          if (type === REACT_FRAGMENT_TYPE) {
            validateFragmentProps(element);
          } else {
            validatePropTypes(element);
          }
          return element;
        }
        __name(createElementWithValidation, "createElementWithValidation");
        var didWarnAboutDeprecatedCreateFactory = false;
        function createFactoryWithValidation(type) {
          var validatedFactory = createElementWithValidation.bind(null, type);
          validatedFactory.type = type;
          {
            if (!didWarnAboutDeprecatedCreateFactory) {
              didWarnAboutDeprecatedCreateFactory = true;
              warn("React.createFactory() is deprecated and will be removed in a future major release. Consider using JSX or use React.createElement() directly instead.");
            }
            Object.defineProperty(validatedFactory, "type", {
              enumerable: false,
              get: /* @__PURE__ */ __name(function() {
                warn("Factory.type is deprecated. Access the class directly before passing it to createFactory.");
                Object.defineProperty(this, "type", {
                  value: type
                });
                return type;
              }, "get")
            });
          }
          return validatedFactory;
        }
        __name(createFactoryWithValidation, "createFactoryWithValidation");
        function cloneElementWithValidation(element, props, children) {
          var newElement = cloneElement.apply(this, arguments);
          for (var i = 2; i < arguments.length; i++) {
            validateChildKeys(arguments[i], newElement.type);
          }
          validatePropTypes(newElement);
          return newElement;
        }
        __name(cloneElementWithValidation, "cloneElementWithValidation");
        function startTransition(scope, options) {
          var prevTransition = ReactCurrentBatchConfig.transition;
          ReactCurrentBatchConfig.transition = {};
          var currentTransition = ReactCurrentBatchConfig.transition;
          {
            ReactCurrentBatchConfig.transition._updatedFibers = /* @__PURE__ */ new Set();
          }
          try {
            scope();
          } finally {
            ReactCurrentBatchConfig.transition = prevTransition;
            {
              if (prevTransition === null && currentTransition._updatedFibers) {
                var updatedFibersCount = currentTransition._updatedFibers.size;
                if (updatedFibersCount > 10) {
                  warn("Detected a large number of updates inside startTransition. If this is due to a subscription please re-write it to use React provided hooks. Otherwise concurrent mode guarantees are off the table.");
                }
                currentTransition._updatedFibers.clear();
              }
            }
          }
        }
        __name(startTransition, "startTransition");
        var didWarnAboutMessageChannel = false;
        var enqueueTaskImpl = null;
        function enqueueTask(task) {
          if (enqueueTaskImpl === null) {
            try {
              var requireString = ("require" + Math.random()).slice(0, 7);
              var nodeRequire = module && module[requireString];
              enqueueTaskImpl = nodeRequire.call(module, "timers").setImmediate;
            } catch (_err) {
              enqueueTaskImpl = /* @__PURE__ */ __name(function(callback) {
                {
                  if (didWarnAboutMessageChannel === false) {
                    didWarnAboutMessageChannel = true;
                    if (typeof MessageChannel === "undefined") {
                      error("This browser does not have a MessageChannel implementation, so enqueuing tasks via await act(async () => ...) will fail. Please file an issue at https://github.com/facebook/react/issues if you encounter this warning.");
                    }
                  }
                }
                var channel = new MessageChannel();
                channel.port1.onmessage = callback;
                channel.port2.postMessage(void 0);
              }, "enqueueTaskImpl");
            }
          }
          return enqueueTaskImpl(task);
        }
        __name(enqueueTask, "enqueueTask");
        var actScopeDepth = 0;
        var didWarnNoAwaitAct = false;
        function act(callback) {
          {
            var prevActScopeDepth = actScopeDepth;
            actScopeDepth++;
            if (ReactCurrentActQueue.current === null) {
              ReactCurrentActQueue.current = [];
            }
            var prevIsBatchingLegacy = ReactCurrentActQueue.isBatchingLegacy;
            var result;
            try {
              ReactCurrentActQueue.isBatchingLegacy = true;
              result = callback();
              if (!prevIsBatchingLegacy && ReactCurrentActQueue.didScheduleLegacyUpdate) {
                var queue = ReactCurrentActQueue.current;
                if (queue !== null) {
                  ReactCurrentActQueue.didScheduleLegacyUpdate = false;
                  flushActQueue(queue);
                }
              }
            } catch (error2) {
              popActScope(prevActScopeDepth);
              throw error2;
            } finally {
              ReactCurrentActQueue.isBatchingLegacy = prevIsBatchingLegacy;
            }
            if (result !== null && typeof result === "object" && typeof result.then === "function") {
              var thenableResult = result;
              var wasAwaited = false;
              var thenable = {
                then: /* @__PURE__ */ __name(function(resolve2, reject) {
                  wasAwaited = true;
                  thenableResult.then(function(returnValue2) {
                    popActScope(prevActScopeDepth);
                    if (actScopeDepth === 0) {
                      recursivelyFlushAsyncActWork(returnValue2, resolve2, reject);
                    } else {
                      resolve2(returnValue2);
                    }
                  }, function(error2) {
                    popActScope(prevActScopeDepth);
                    reject(error2);
                  });
                }, "then")
              };
              {
                if (!didWarnNoAwaitAct && typeof Promise !== "undefined") {
                  Promise.resolve().then(function() {
                  }).then(function() {
                    if (!wasAwaited) {
                      didWarnNoAwaitAct = true;
                      error("You called act(async () => ...) without await. This could lead to unexpected testing behaviour, interleaving multiple act calls and mixing their scopes. You should - await act(async () => ...);");
                    }
                  });
                }
              }
              return thenable;
            } else {
              var returnValue = result;
              popActScope(prevActScopeDepth);
              if (actScopeDepth === 0) {
                var _queue = ReactCurrentActQueue.current;
                if (_queue !== null) {
                  flushActQueue(_queue);
                  ReactCurrentActQueue.current = null;
                }
                var _thenable = {
                  then: /* @__PURE__ */ __name(function(resolve2, reject) {
                    if (ReactCurrentActQueue.current === null) {
                      ReactCurrentActQueue.current = [];
                      recursivelyFlushAsyncActWork(returnValue, resolve2, reject);
                    } else {
                      resolve2(returnValue);
                    }
                  }, "then")
                };
                return _thenable;
              } else {
                var _thenable2 = {
                  then: /* @__PURE__ */ __name(function(resolve2, reject) {
                    resolve2(returnValue);
                  }, "then")
                };
                return _thenable2;
              }
            }
          }
        }
        __name(act, "act");
        function popActScope(prevActScopeDepth) {
          {
            if (prevActScopeDepth !== actScopeDepth - 1) {
              error("You seem to have overlapping act() calls, this is not supported. Be sure to await previous act() calls before making a new one. ");
            }
            actScopeDepth = prevActScopeDepth;
          }
        }
        __name(popActScope, "popActScope");
        function recursivelyFlushAsyncActWork(returnValue, resolve2, reject) {
          {
            var queue = ReactCurrentActQueue.current;
            if (queue !== null) {
              try {
                flushActQueue(queue);
                enqueueTask(function() {
                  if (queue.length === 0) {
                    ReactCurrentActQueue.current = null;
                    resolve2(returnValue);
                  } else {
                    recursivelyFlushAsyncActWork(returnValue, resolve2, reject);
                  }
                });
              } catch (error2) {
                reject(error2);
              }
            } else {
              resolve2(returnValue);
            }
          }
        }
        __name(recursivelyFlushAsyncActWork, "recursivelyFlushAsyncActWork");
        var isFlushing = false;
        function flushActQueue(queue) {
          {
            if (!isFlushing) {
              isFlushing = true;
              var i = 0;
              try {
                for (; i < queue.length; i++) {
                  var callback = queue[i];
                  do {
                    callback = callback(true);
                  } while (callback !== null);
                }
                queue.length = 0;
              } catch (error2) {
                queue = queue.slice(i + 1);
                throw error2;
              } finally {
                isFlushing = false;
              }
            }
          }
        }
        __name(flushActQueue, "flushActQueue");
        var createElement$1 = createElementWithValidation;
        var cloneElement$1 = cloneElementWithValidation;
        var createFactory = createFactoryWithValidation;
        var Children = {
          map: mapChildren,
          forEach: forEachChildren,
          count: countChildren,
          toArray,
          only: onlyChild
        };
        exports.Children = Children;
        exports.Component = Component;
        exports.Fragment = REACT_FRAGMENT_TYPE;
        exports.Profiler = REACT_PROFILER_TYPE;
        exports.PureComponent = PureComponent;
        exports.StrictMode = REACT_STRICT_MODE_TYPE;
        exports.Suspense = REACT_SUSPENSE_TYPE;
        exports.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED = ReactSharedInternals;
        exports.act = act;
        exports.cloneElement = cloneElement$1;
        exports.createContext = createContext;
        exports.createElement = createElement$1;
        exports.createFactory = createFactory;
        exports.createRef = createRef;
        exports.forwardRef = forwardRef;
        exports.isValidElement = isValidElement;
        exports.lazy = lazy;
        exports.memo = memo;
        exports.startTransition = startTransition;
        exports.unstable_act = act;
        exports.useCallback = useCallback2;
        exports.useContext = useContext;
        exports.useDebugValue = useDebugValue;
        exports.useDeferredValue = useDeferredValue;
        exports.useEffect = useEffect2;
        exports.useId = useId;
        exports.useImperativeHandle = useImperativeHandle;
        exports.useInsertionEffect = useInsertionEffect;
        exports.useLayoutEffect = useLayoutEffect;
        exports.useMemo = useMemo2;
        exports.useReducer = useReducer;
        exports.useRef = useRef2;
        exports.useState = useState2;
        exports.useSyncExternalStore = useSyncExternalStore;
        exports.useTransition = useTransition;
        exports.version = ReactVersion;
        if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ !== "undefined" && typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop === "function") {
          __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop(new Error());
        }
      })();
    }
  }
});

// node_modules/.pnpm/react@18.3.1/node_modules/react/index.js
var require_react = __commonJS({
  "node_modules/.pnpm/react@18.3.1/node_modules/react/index.js"(exports, module) {
    "use strict";
    if (process.env.NODE_ENV === "production") {
      module.exports = require_react_production_min();
    } else {
      module.exports = require_react_development();
    }
  }
});

// src/agy/sidecar.ts
import { existsSync as existsSync3, readFileSync as readFileSync3, realpathSync } from "node:fs";
import { homedir as homedir2 } from "node:os";
import { dirname as dirname3, join as join5 } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

// src/core/files.ts
import { constants } from "node:fs";
import { lstat, mkdir, open, readdir as readdir2, realpath, rename, stat as stat2, unlink } from "node:fs/promises";
import { basename, dirname, extname, isAbsolute as isAbsolute2, join as join2, relative, resolve, sep } from "node:path";
import { randomUUID } from "node:crypto";

// src/types.ts
var TaskError = class extends Error {
  constructor(code2, message, details) {
    super(message);
    this.code = code2;
    this.details = details;
    this.name = "TaskError";
  }
  static {
    __name(this, "TaskError");
  }
};

// src/core/codes.ts
var TASK_CODE_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]{0,23}$/;
function normalizeTaskCode(value) {
  return value.trim();
}
__name(normalizeTaskCode, "normalizeTaskCode");
function taskCodeKey(code2) {
  return code2.trim().toUpperCase();
}
__name(taskCodeKey, "taskCodeKey");
function isValidTaskCode(code2) {
  return TASK_CODE_PATTERN.test(code2.trim());
}
__name(isValidTaskCode, "isValidTaskCode");
function validateTaskCode(code2) {
  if (typeof code2 !== "string" || !isValidTaskCode(code2)) {
    throw new TaskError(
      "invalid_document",
      'Task code must be 1\u201324 characters of letters, digits, ".", "_" or "-", starting with a letter or digit.'
    );
  }
}
__name(validateTaskCode, "validateTaskCode");
function compareTasksForCode(a, b) {
  return a.order - b.order || a.title.localeCompare(b.title) || a.id.localeCompare(b.id);
}
__name(compareTasksForCode, "compareTasksForCode");
function nextTopLevelCode(usedKeys) {
  let n = 1;
  while (usedKeys.has(`T${n}`)) n += 1;
  return `T${n}`;
}
__name(nextTopLevelCode, "nextTopLevelCode");
function nextChildCode(parentCode, usedKeys) {
  const prefix = parentCode.trim();
  let n = 1;
  while (usedKeys.has(taskCodeKey(`${prefix}.${n}`))) n += 1;
  return `${prefix}.${n}`;
}
__name(nextChildCode, "nextChildCode");
function resolveTaskCodes(tasks) {
  const sorted = [...tasks].sort(compareTasksForCode);
  const byId = new Map(sorted.map((task) => [task.id, task]));
  const resolved = /* @__PURE__ */ new Map();
  const usedKeys = /* @__PURE__ */ new Set();
  for (const task of sorted) {
    if (typeof task.code === "string" && isValidTaskCode(task.code)) {
      const normalized = normalizeTaskCode(task.code);
      resolved.set(task.id, normalized);
      usedKeys.add(taskCodeKey(normalized));
    }
  }
  const children = /* @__PURE__ */ new Map();
  for (const task of sorted) {
    const parentId = task.parent && byId.has(task.parent) ? task.parent : null;
    const list = children.get(parentId);
    if (list) list.push(task);
    else children.set(parentId, [task]);
  }
  const visited = /* @__PURE__ */ new Set();
  const visit = /* @__PURE__ */ __name((parentId) => {
    for (const task of children.get(parentId) ?? []) {
      if (visited.has(task.id)) continue;
      visited.add(task.id);
      if (!resolved.has(task.id)) {
        const parentCode = parentId !== null ? resolved.get(parentId) : void 0;
        const allocated = parentCode ? nextChildCode(parentCode, usedKeys) : nextTopLevelCode(usedKeys);
        resolved.set(task.id, allocated);
        usedKeys.add(taskCodeKey(allocated));
      }
      visit(task.id);
    }
  }, "visit");
  visit(null);
  for (const task of sorted) {
    if (!resolved.has(task.id)) {
      const allocated = nextTopLevelCode(usedKeys);
      resolved.set(task.id, allocated);
      usedKeys.add(taskCodeKey(allocated));
    }
  }
  return resolved;
}
__name(resolveTaskCodes, "resolveTaskCodes");
function assertUniqueExplicitCode(tasks, code2, excludeTaskId) {
  const key = taskCodeKey(code2);
  const conflict = tasks.find(
    (task) => task.id !== excludeTaskId && typeof task.code === "string" && taskCodeKey(task.code) === key
  );
  if (conflict) {
    throw new TaskError("duplicate_code", `Task code ${code2} is already used by ${conflict.title}.`);
  }
}
__name(assertUniqueExplicitCode, "assertUniqueExplicitCode");
function allocateCodeForCreate(tasks, parentId, requestedCode) {
  if (requestedCode !== void 0 && requestedCode.trim() !== "") {
    validateTaskCode(requestedCode);
    const normalized = normalizeTaskCode(requestedCode);
    assertUniqueExplicitCode(tasks, normalized);
    return normalized;
  }
  const resolved = resolveTaskCodes(tasks);
  const usedKeys = new Set([...resolved.values()].map(taskCodeKey));
  const parentCode = parentId !== null ? resolved.get(parentId) : void 0;
  return parentCode ? nextChildCode(parentCode, usedKeys) : nextTopLevelCode(usedKeys);
}
__name(allocateCodeForCreate, "allocateCodeForCreate");

// src/core/document.ts
import { createHash } from "node:crypto";
var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
var changesFields = /* @__PURE__ */ new Set(["title", "code", "summary", "parent", "order", "archived", "body"]);
function hash(content) {
  return createHash("sha256").update(content).digest("hex");
}
__name(hash, "hash");
function validateId(id) {
  if (typeof id !== "string" || !UUID.test(id)) throw new TaskError("invalid_id", "Task ID must be a lowercase UUID.");
}
__name(validateId, "validateId");
function invalid(message) {
  throw new TaskError("invalid_document", message);
}
__name(invalid, "invalid");
function validateTask(task) {
  validateId(task.id);
  if (typeof task.title !== "string" || !task.title.trim()) invalid("Title must be a nonempty string.");
  if (task.code !== void 0) validateTaskCode(task.code);
  if (task.parent !== null) validateId(task.parent);
  if (task.summary !== void 0 && (typeof task.summary !== "string" || task.summary.length > 500)) invalid("Summary must be a string of at most 500 characters.");
  if (!Number.isSafeInteger(task.order)) invalid("Order must be a safe integer.");
  if (typeof task.archived !== "boolean") invalid("Archived must be a boolean.");
  if (typeof task.body !== "string") invalid("Body must be a string.");
}
__name(validateTask, "validateTask");
function validateChanges(changes) {
  if (!changes || typeof changes !== "object" || Array.isArray(changes)) invalid("Changes must be an object.");
  for (const [key, value] of Object.entries(changes)) {
    if (!changesFields.has(key) || value === void 0) invalid(`Invalid task field: ${key}.`);
  }
}
__name(validateChanges, "validateChanges");

// src/core/session-inbox.ts
import { readFile, readdir, stat } from "node:fs/promises";
import { isAbsolute, join } from "node:path";
var MAX_REQUEST = 256 * 1024;
var FIELDS = /* @__PURE__ */ new Set(["version", "workspaceId", "cwd", "agentPreset", "model", "taskId", "prompt"]);
var utf8 = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });
var messageOf = /* @__PURE__ */ __name((error) => error instanceof Error ? error.message : String(error), "messageOf");
function object(value) {
  return !!value && typeof value === "object" && !Array.isArray(value);
}
__name(object, "object");
function invalid2(message) {
  throw new TaskError("invalid_request", message);
}
__name(invalid2, "invalid");
function nonEmpty(value, name) {
  if (typeof value !== "string" || !value.trim()) invalid2(`"${name}" must be a nonempty string.`);
  return value;
}
__name(nonEmpty, "nonEmpty");
function optionalString(value, name) {
  if (value === void 0) return void 0;
  return nonEmpty(value, name);
}
__name(optionalString, "optionalString");
function parseModel(value) {
  if (!object(value)) invalid2('"model" must be an object.');
  for (const key of Object.keys(value)) if (!["provider", "model", "reasoningEffort"].includes(key)) invalid2(`Unknown model field: ${key}.`);
  return {
    provider: nonEmpty(value.provider, "model.provider"),
    model: nonEmpty(value.model, "model.model"),
    ...value.reasoningEffort !== void 0 ? { reasoningEffort: nonEmpty(value.reasoningEffort, "model.reasoningEffort") } : {}
  };
}
__name(parseModel, "parseModel");
function parseSessionRequest(content) {
  let data;
  try {
    data = JSON.parse(content);
  } catch {
    invalid2("Request must be valid JSON.");
  }
  if (!object(data)) invalid2("Request must be a JSON object.");
  for (const key of Object.keys(data)) if (!FIELDS.has(key)) invalid2(`Unknown field: ${key}.`);
  if (data.version !== 1) invalid2('"version" must be 1.');
  const workspaceId = optionalString(data.workspaceId, "workspaceId");
  const cwd = optionalString(data.cwd, "cwd");
  if (cwd !== void 0 && (!isAbsolute(cwd) || cwd.includes("\0"))) invalid2('"cwd" must be an absolute path.');
  if (workspaceId === void 0 === (cwd === void 0)) invalid2('Provide exactly one of "workspaceId" or "cwd".');
  const taskId = data.taskId === void 0 ? void 0 : nonEmpty(data.taskId, "taskId");
  if (taskId !== void 0 && !UUID.test(taskId)) invalid2('"taskId" must be a task UUID.');
  const prompt = data.prompt === void 0 ? void 0 : data.prompt;
  if (prompt !== void 0 && typeof prompt !== "string") invalid2('"prompt" must be a string.');
  return {
    version: 1,
    ...workspaceId !== void 0 ? { workspaceId } : {},
    ...cwd !== void 0 ? { cwd } : {},
    ...data.agentPreset !== void 0 ? { agentPreset: nonEmpty(data.agentPreset, "agentPreset") } : {},
    ...data.model !== void 0 ? { model: parseModel(data.model) } : {},
    ...taskId !== void 0 ? { taskId } : {},
    ...prompt !== void 0 && prompt !== "" ? { prompt } : {}
  };
}
__name(parseSessionRequest, "parseSessionRequest");
async function scanSessionInbox(directory) {
  const result = { entries: [], diagnostics: [] };
  if (!directory) return result;
  let names;
  try {
    names = (await readdir(directory)).sort();
  } catch (error) {
    if (error.code === "ENOENT") return result;
    throw error;
  }
  for (const name of names) {
    if (!name.endsWith(".json") || name.startsWith(".")) continue;
    const path = join(directory, name);
    try {
      const info = await stat(path);
      if (!info.isFile()) continue;
      if (info.size > MAX_REQUEST) throw new TaskError("file_too_large", `Request exceeds ${MAX_REQUEST} bytes.`);
      let content;
      try {
        content = utf8.decode(await readFile(path));
      } catch (error) {
        if (error instanceof TypeError) throw new TaskError("invalid_encoding", "Request must contain UTF-8 text.");
        throw error;
      }
      result.entries.push({ name, path, content, version: hash(content), request: parseSessionRequest(content) });
    } catch (error) {
      result.diagnostics.push({ path, message: messageOf(error) });
    }
  }
  return result;
}
__name(scanSessionInbox, "scanSessionInbox");

// src/core/files.ts
var defaults = { homeDirectory: "", homeWorkspaceId: null, tasksDirectory: "tasks" };
var INBOX_DIRECTORY = "inbox";
var DELETED_DIRECTORY = "deleted";
var TASK_META_FILE = ".task.json";
var TASK_README_FILE = "README.md";
var TASK_META_CONFLICT = /^\.task(?:\s*\(\d+\)|\s+\([^)]*conflict[^)]*\)|\.sync-conflict-[^/]+)\.json$/i;
var MAX_LOCAL = 4 * 1024 * 1024;
var MAX_DOCUMENT = 1024 * 1024;
var MAX_ATTACHMENT = 8 * 1024 * 1024;
var utf82 = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });
var pending = Promise.resolve();
function serialized(operation) {
  const result = pending.then(operation, operation);
  pending = result.catch(() => {
  });
  return result;
}
__name(serialized, "serialized");
function code(error) {
  return error?.code;
}
__name(code, "code");
function within(root, target) {
  const suffix = relative(root, target);
  return suffix === "" || !isAbsolute2(suffix) && suffix !== ".." && !suffix.startsWith(`..${sep}`);
}
__name(within, "within");
var ID_LENGTHS = [8, 12, 16, 20, 32, 36];
var MAX_TITLE_BYTES = 180;
function clipBytes(value, maxBytes) {
  if (Buffer.byteLength(value) <= maxBytes) return value;
  let result = "";
  for (const char of value) {
    if (Buffer.byteLength(result + char) > maxBytes) break;
    result += char;
  }
  return result;
}
__name(clipBytes, "clipBytes");
function cleanFolderBase(title) {
  const cleaned = title.replace(/[\u0000-\u001f\u007f/\\<>:"|?*]/g, "-").replace(/\s+/g, " ").trim().replace(/[. ]+$/g, "");
  const clipped = clipBytes(cleaned, MAX_TITLE_BYTES).replace(/[. ]+$/g, "");
  const reserved = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i.test(clipped) || clipped === INBOX_DIRECTORY || clipped === DELETED_DIRECTORY || clipped.startsWith(".");
  return clipped && !reserved ? clipped : `_${clipped || "task"}`;
}
__name(cleanFolderBase, "cleanFolderBase");
function taskFolderName(title, id, idLength = 8) {
  const base = cleanFolderBase(title);
  return id ? `${base}--${id.slice(0, idLength)}` : base;
}
__name(taskFolderName, "taskFolderName");
function object2(value) {
  return !!value && typeof value === "object" && !Array.isArray(value);
}
__name(object2, "object");
function settingsOf(value) {
  if (!object2(value) || typeof value.homeDirectory !== "string" || value.homeDirectory !== "" && (!isAbsolute2(value.homeDirectory) || value.homeDirectory.includes("\0")) || !(value.homeWorkspaceId === null || typeof value.homeWorkspaceId === "string")) {
    throw new TaskError("invalid_settings", "Home must be an absolute workspace directory.");
  }
  const tasksDirectory = value.tasksDirectory ?? "tasks";
  if (typeof tasksDirectory !== "string" || !tasksDirectory.trim() || isAbsolute2(tasksDirectory) || /[\\\0:]/.test(tasksDirectory) || tasksDirectory.split("/").some((part) => part === ".." || part === ".")) {
    throw new TaskError("invalid_settings", "Tasks directory must be a relative directory within Home.");
  }
  return {
    homeDirectory: value.homeDirectory ? resolve(value.homeDirectory) : "",
    homeWorkspaceId: value.homeWorkspaceId,
    tasksDirectory
  };
}
__name(settingsOf, "settingsOf");
async function exists(path) {
  try {
    await lstat(path);
    return true;
  } catch (error) {
    if (code(error) === "ENOENT") return false;
    throw error;
  }
}
__name(exists, "exists");
async function bytes(path, limit) {
  const file = await open(path, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
  try {
    const info = await file.stat();
    if (!info.isFile()) throw new TaskError("invalid_file", `Not a regular file: ${path}`);
    if (info.size > limit) throw new TaskError("file_too_large", `File exceeds ${limit} bytes: ${path}`);
    const buffer = Buffer.alloc(Math.min(info.size + 1, limit + 1));
    let count = 0;
    while (count < buffer.length) {
      const result = await file.read(buffer, count, buffer.length - count, null);
      if (!result.bytesRead) break;
      count += result.bytesRead;
    }
    if (count > info.size) throw new TaskError("version_conflict", "File changed while reading.");
    return buffer.subarray(0, count);
  } finally {
    await file.close();
  }
}
__name(bytes, "bytes");
async function text(path, limit) {
  try {
    return utf82.decode(await bytes(path, limit));
  } catch (error) {
    if (error instanceof TypeError) throw new TaskError("invalid_encoding", "File must contain UTF-8 text.");
    throw error;
  }
}
__name(text, "text");
async function json(path) {
  try {
    return JSON.parse(await text(path, MAX_LOCAL));
  } catch (error) {
    if (code(error) === "ENOENT") return void 0;
    if (error instanceof SyntaxError) throw new TaskError("invalid_local_data", `Invalid JSON: ${path}`);
    throw error;
  }
}
__name(json, "json");
async function atomicWrite(path, content, beforeCommit) {
  const temp = join2(dirname(path), `.taskmd-${randomUUID()}.tmp`);
  try {
    const file = await open(temp, "wx", 384);
    try {
      await file.writeFile(content, "utf8");
      await file.sync();
    } finally {
      await file.close();
    }
    await beforeCommit?.();
    await rename(temp, path);
  } finally {
    await unlink(temp).catch((error) => {
      if (code(error) !== "ENOENT") throw error;
    });
  }
}
__name(atomicWrite, "atomicWrite");
async function writeJson(path, data) {
  const content = `${JSON.stringify(data, null, 2)}
`;
  if (Buffer.byteLength(content) > MAX_LOCAL) throw new TaskError("file_too_large", "Local settings or bindings exceed 4 MiB.");
  await atomicWrite(path, content);
}
__name(writeJson, "writeJson");
function serializeMeta(meta) {
  return `${JSON.stringify(meta, null, 2)}
`;
}
__name(serializeMeta, "serializeMeta");
function versionOf(folder, rawMeta, body) {
  return hash(`${folder}\0${rawMeta}\0${body}`);
}
__name(versionOf, "versionOf");
function parseMeta(raw, title) {
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new TaskError("invalid_document", "Invalid .task.json metadata.");
  }
  if (!object2(data)) throw new TaskError("invalid_document", ".task.json must be a JSON object.");
  const rawCode = data.code;
  const parsedCode = typeof rawCode === "string" ? rawCode.trim() ? normalizeTaskCode(rawCode) : void 0 : rawCode;
  const meta = {
    taskmd: 1,
    id: data.id,
    parent: data.parent ?? null,
    order: data.order ?? 0,
    archived: data.archived ?? false,
    ...parsedCode !== void 0 ? { code: parsedCode } : {},
    ...data.summary !== void 0 ? { summary: data.summary } : {}
  };
  validateTask({ ...meta, title, body: "" });
  return meta;
}
__name(parseMeta, "parseMeta");
function parentError(task, tasks) {
  const byId = new Map(tasks.map((item) => [item.id, item]));
  const seen = /* @__PURE__ */ new Set([task.id]);
  let parent = task.parent;
  while (parent !== null) {
    if (seen.has(parent)) return "Parent hierarchy must not contain cycles.";
    seen.add(parent);
    const ancestor = byId.get(parent);
    if (!ancestor) return `Parent ${parent} does not exist.`;
    parent = ancestor.parent;
  }
  return void 0;
}
__name(parentError, "parentError");
function assertSessionId(value) {
  if (typeof value !== "string" || !value.trim() || value.length > 500 || value.includes("\0")) {
    throw new TaskError("invalid_session", "Session ID must be a nonempty string of at most 500 characters.");
  }
}
__name(assertSessionId, "assertSessionId");
function isTaskDirectoryName(name) {
  return Boolean(name) && !name.startsWith(".") && name !== INBOX_DIRECTORY && name !== DELETED_DIRECTORY;
}
__name(isTaskDirectoryName, "isTaskDirectoryName");
var TaskFiles = class {
  static {
    __name(this, "TaskFiles");
  }
  localDirectory;
  pollIntervalMs;
  settings = { ...defaults };
  home = "";
  directory = "";
  inbox = "";
  listeners = /* @__PURE__ */ new Set();
  timer;
  fingerprint;
  polling = false;
  closed = false;
  constructor(options) {
    if (!options.localDirectory || !isAbsolute2(options.localDirectory)) throw new TaskError("invalid_settings", "Local directory must be absolute.");
    this.localDirectory = resolve(options.localDirectory);
    this.pollIntervalMs = Math.max(250, Math.round(options.pollIntervalMs ?? 2e3));
  }
  async init() {
    await serialized(async () => {
      await this.prepareLocal();
      try {
        await this.prepare();
        this.fingerprint = await this.snapshotFingerprint();
      } catch (error) {
        this.fingerprint = `error:${error.message}`;
      }
    });
    if (this.closed || this.timer) return;
    this.timer = setInterval(() => {
      if (this.polling || this.closed || !this.listeners.size) return;
      this.polling = true;
      void serialized(async () => {
        if (this.closed) return;
        let next;
        try {
          await this.prepare();
          next = await this.snapshotFingerprint();
        } catch (error) {
          next = `error:${error.message}`;
        }
        if (next !== this.fingerprint) {
          this.fingerprint = next;
          this.notify();
        }
      }).finally(() => {
        this.polling = false;
      });
    }, this.pollIntervalMs);
    this.timer.unref();
  }
  close() {
    this.closed = true;
    clearInterval(this.timer);
    this.timer = void 0;
    this.listeners.clear();
  }
  subscribe(listener) {
    if (!this.closed) this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }
  notify() {
    if (this.closed) return;
    for (const listener of this.listeners) {
      try {
        listener();
      } catch {
      }
    }
  }
  async prepare() {
    await mkdir(this.localDirectory, { recursive: true, mode: 448 });
    this.settings = settingsOf(await json(join2(this.localDirectory, "settings.json")) ?? defaults);
    const paths = await this.paths(this.settings);
    this.home = paths.home;
    this.directory = paths.directory;
    this.inbox = paths.inbox;
  }
  async paths(settings) {
    if (!settings.homeDirectory) return { home: "", directory: "", inbox: "" };
    const home = await realpath(settings.homeDirectory);
    if (!(await stat2(home)).isDirectory()) throw new TaskError("invalid_settings", "Home must be a directory.");
    let directory = home;
    for (const part of settings.tasksDirectory.split("/").filter(Boolean)) {
      const candidate = join2(directory, part);
      try {
        await mkdir(candidate);
      } catch (error) {
        if (code(error) !== "EEXIST") throw error;
      }
      directory = await realpath(candidate);
      if (!within(home, directory) || directory === home || !(await stat2(directory)).isDirectory()) {
        throw new TaskError("path_outside_home", "Tasks directory must resolve within Home.");
      }
    }
    if (directory === home) throw new TaskError("invalid_settings", "Tasks directory must be below Home.");
    let inbox = directory;
    for (const part of INBOX_DIRECTORY.split("/")) {
      const candidate = join2(inbox, part);
      try {
        await mkdir(candidate);
      } catch (error) {
        if (code(error) !== "EEXIST") throw error;
      }
      inbox = await realpath(candidate);
      if (!within(directory, inbox) || inbox === directory || !(await stat2(inbox)).isDirectory()) {
        throw new TaskError("path_outside_home", "Inbox directory must resolve within the tasks directory.");
      }
    }
    const local = await realpath(this.localDirectory);
    if (within(directory, local) || within(local, directory)) throw new TaskError("invalid_settings", "Tasks and local settings directories must be separate.");
    return { home, directory, inbox };
  }
  configured() {
    if (!this.directory) throw new TaskError("not_configured", "Choose a Home workspace first.");
  }
  async assertDirectory() {
    const paths = await this.paths(this.settings);
    if (paths.home !== this.home || paths.directory !== this.directory || paths.inbox !== this.inbox) throw new TaskError("path_changed", "Home or tasks directory changed during the operation.");
  }
  /**
   * Visit task folders. A task lives directly below the tasks directory, or
   * inside its parent task's folder; a nested folder is a task only when it
   * already carries metadata, so ordinary material directories stay material.
   * The callback decides whether the folder is a task and may be descended into.
   */
  async walkTaskDirs(visit) {
    const descend = /* @__PURE__ */ __name(async (dirPath, topLevel) => {
      let entries;
      try {
        entries = await readdir2(dirPath, { withFileTypes: true });
      } catch (error) {
        if (code(error) === "ENOENT") return;
        throw error;
      }
      entries.sort((a, b) => a.name.localeCompare(b.name));
      for (const entry of entries) {
        if (!entry.isDirectory() || !isTaskDirectoryName(entry.name)) continue;
        if (topLevel && (entry.name === INBOX_DIRECTORY || entry.name === DELETED_DIRECTORY)) continue;
        const childPath = join2(dirPath, entry.name);
        if (await visit(childPath, entry.name, topLevel)) await descend(childPath, false);
      }
    }, "descend");
    await descend(this.directory, true);
  }
  /** Detect cloud-sync conflict copies of `.task.json` (e.g. `.task (1).json`). */
  async findMetaConflict(dirPath) {
    try {
      const names = await readdir2(dirPath);
      names.sort((a, b) => a.localeCompare(b));
      return names.find((name) => TASK_META_CONFLICT.test(name));
    } catch {
      return void 0;
    }
  }
  /** Ensure a task folder has a minimal `.task.json` so manually created folders work out of the box. */
  async ensureMeta(dirPath, title) {
    const metaPath = join2(dirPath, TASK_META_FILE);
    try {
      const raw2 = await text(metaPath, MAX_LOCAL);
      return { meta: parseMeta(raw2, title), raw: raw2 };
    } catch (error) {
      if (code(error) !== "ENOENT") throw error;
    }
    const conflict = await this.findMetaConflict(dirPath);
    if (conflict) {
      throw new TaskError(
        "invalid_document",
        `Missing ${TASK_META_FILE} while cloud sync conflict copy ${conflict} exists; resolve the conflict copy instead of auto-initializing.`
      );
    }
    const initial = { taskmd: 1, id: randomUUID(), parent: null, order: 0, archived: false };
    const raw = serializeMeta(initial);
    try {
      const file = await open(metaPath, "wx", 384);
      try {
        await file.writeFile(raw, "utf8");
        await file.sync();
      } finally {
        await file.close();
      }
      return { meta: initial, raw };
    } catch (error) {
      if (code(error) === "EEXIST") {
        const existing = await text(metaPath, MAX_LOCAL);
        return { meta: parseMeta(existing, title), raw: existing };
      }
      throw error;
    }
  }
  async readOptionalReadme(dirPath) {
    try {
      return await text(join2(dirPath, TASK_README_FILE), MAX_DOCUMENT);
    } catch (error) {
      if (code(error) === "ENOENT") return "";
      throw error;
    }
  }
  async readFolderRecord(dirPath, autoInitMeta) {
    const title = basename(dirPath);
    let meta;
    let rawMeta;
    if (autoInitMeta) {
      const ensured = await this.ensureMeta(dirPath, title);
      meta = ensured.meta;
      rawMeta = ensured.raw;
    } else {
      rawMeta = await text(join2(dirPath, TASK_META_FILE), MAX_LOCAL);
      meta = parseMeta(rawMeta, title);
    }
    const body = await this.readOptionalReadme(dirPath);
    const task = {
      id: meta.id,
      title,
      ...meta.code !== void 0 ? { code: meta.code } : {},
      ...meta.summary !== void 0 ? { summary: meta.summary } : {},
      parent: meta.parent,
      order: meta.order,
      archived: meta.archived,
      body
    };
    return {
      task,
      version: versionOf(title, rawMeta, body),
      path: dirPath
    };
  }
  async scan() {
    const state = { settings: { ...this.settings }, tasks: [], diagnostics: [], inbox: { directory: INBOX_DIRECTORY, pending: 0, diagnostics: [] } };
    if (!this.directory) return state;
    await this.assertDirectory();
    const seen = /* @__PURE__ */ new Map();
    await this.walkTaskDirs(async (dirPath, name, topLevel) => {
      if (!topLevel && !await exists(join2(dirPath, TASK_META_FILE))) return false;
      let record;
      try {
        record = await this.readFolderRecord(dirPath, topLevel);
      } catch (error) {
        state.diagnostics.push({ path: dirPath, message: error.message });
        return false;
      }
      const previous = seen.get(record.task.id);
      if (previous) {
        state.diagnostics.push({ path: dirPath, message: `Task ID ${record.task.id} is also used by ${previous}.` });
        return false;
      }
      seen.set(record.task.id, name);
      state.tasks.push(record);
      return true;
    });
    state.tasks.sort((a, b) => a.task.order - b.task.order || a.task.title.localeCompare(b.task.title) || a.task.id.localeCompare(b.task.id));
    const tasks = state.tasks.map((record) => record.task);
    const seenCodes = /* @__PURE__ */ new Map();
    for (const record of state.tasks) {
      const message = parentError(record.task, tasks);
      if (message) state.diagnostics.push({ path: record.path, message });
      if (record.task.code !== void 0) {
        const key = taskCodeKey(record.task.code);
        const previous = seenCodes.get(key);
        if (previous) {
          state.diagnostics.push({ path: record.path, message: `Task code ${record.task.code} is also used by ${previous}.` });
        } else {
          seenCodes.set(key, record.task.title);
        }
      }
    }
    return state;
  }
  async statePrepared() {
    const state = await this.scan();
    const inbox = await scanSessionInbox(this.inbox);
    state.inbox = { directory: INBOX_DIRECTORY, pending: inbox.entries.length, diagnostics: inbox.diagnostics };
    return state;
  }
  async snapshotFingerprint() {
    const inbox = await scanSessionInbox(this.inbox);
    return hash(JSON.stringify([
      await this.scan(),
      await this.bindingData(),
      inbox.entries.map((entry) => [entry.name, entry.version]),
      inbox.diagnostics.map((item) => [item.path, item.message])
    ]));
  }
  /** Valid JSON Session requests waiting in the inbox; malformed files stay there with diagnostics. */
  sessionInbox() {
    return serialized(async () => {
      await this.prepare();
      return scanSessionInbox(this.inbox);
    });
  }
  /** Absolute inbox path (empty when Home is not configured). */
  inboxPath() {
    return serialized(async () => {
      await this.prepare();
      return this.inbox;
    });
  }
  state() {
    return serialized(async () => {
      await this.prepare();
      return this.statePrepared();
    });
  }
  configure(settings) {
    return serialized(async () => {
      await this.prepareLocal();
      const next = settingsOf(settings);
      const paths = await this.paths(next);
      await writeJson(join2(this.localDirectory, "settings.json"), next);
      this.settings = next;
      this.home = paths.home;
      this.directory = paths.directory;
      this.inbox = paths.inbox;
      const state = await this.statePrepared();
      this.notify();
      return state;
    });
  }
  async prepareLocal() {
    await mkdir(this.localDirectory, { recursive: true, mode: 448 });
  }
  /** Folder names are display labels; `.task.json` UUID is the lookup key. */
  async findPath(id) {
    const short = id.slice(0, 8);
    const matches = [];
    await this.walkTaskDirs(async (dirPath, name, topLevel) => {
      if (!topLevel && !await exists(join2(dirPath, TASK_META_FILE))) return false;
      try {
        if (parseMeta(await text(join2(dirPath, TASK_META_FILE), MAX_LOCAL), name).id === id) matches.push({ path: dirPath, name });
        return true;
      } catch {
        return false;
      }
    });
    const found = matches.find((item) => item.name.includes(short)) ?? matches[0];
    if (found) return found.path;
    throw new TaskError("not_found", "Task does not exist.");
  }
  async readCurrent(id, expected) {
    this.configured();
    validateId(id);
    await this.assertDirectory();
    const dirPath = await this.findPath(id);
    let record;
    try {
      record = await this.readFolderRecord(dirPath, false);
    } catch (error) {
      if (code(error) === "ENOENT") throw new TaskError("not_found", "Task does not exist.");
      throw error;
    }
    if (expected && expected.version !== record.version) {
      throw new TaskError("version_conflict", "Task changed. Reload and merge your draft before saving.", { latestVersion: record.version });
    }
    if (record.task.id !== id) throw new TaskError("invalid_document", "Task ID does not match its metadata.");
    return record;
  }
  read(id) {
    return serialized(async () => {
      await this.prepare();
      return this.readCurrent(id);
    });
  }
  hasTask(id) {
    return serialized(async () => {
      await this.prepare();
      if (!this.directory) return false;
      try {
        await this.readCurrent(id);
        return true;
      } catch (error) {
        if (error instanceof TaskError && error.code === "not_found") return false;
        throw error;
      }
    });
  }
  create(input) {
    return serialized(async () => {
      await this.prepare();
      this.configured();
      if (!object2(input) || Object.keys(input).some((key) => !["title", "parent", "body", "summary", "code"].includes(key))) throw new TaskError("invalid_document", "Invalid create input.");
      if (input.code !== void 0 && typeof input.code !== "string") throw new TaskError("invalid_document", "Task code must be a string.");
      const state = await this.scan();
      const parent = input.parent ?? null;
      const siblings = state.tasks.filter((record) => record.task.parent === parent);
      const order = Math.max(-1, ...siblings.map((record) => record.task.order)) + 1;
      const id = randomUUID();
      const body = input.body ?? "";
      const taskCode = allocateCodeForCreate(state.tasks.map((record) => record.task), parent, input.code);
      const task = {
        id,
        title: input.title,
        code: taskCode,
        ...input.summary !== void 0 ? { summary: input.summary } : {},
        parent,
        order,
        archived: false,
        body
      };
      validateTask(task);
      this.validateParent(task, state);
      await this.assertDirectory();
      const dirPath = await this.createFolder(task.title, task.id, this.baseDirOf(parent, state));
      const meta = {
        taskmd: 1,
        id: task.id,
        parent: task.parent,
        order: task.order,
        archived: task.archived,
        code: taskCode,
        ...task.summary !== void 0 ? { summary: task.summary } : {}
      };
      const rawMeta = serializeMeta(meta);
      await atomicWrite(join2(dirPath, TASK_META_FILE), rawMeta);
      if (body.length > 0) {
        await atomicWrite(join2(dirPath, TASK_README_FILE), body);
      }
      const created = {
        task: { ...task, title: basename(dirPath) },
        version: versionOf(basename(dirPath), rawMeta, body),
        path: dirPath
      };
      this.notify();
      return created;
    });
  }
  /** A child task folder lives inside its parent task folder; top-level tasks live in the tasks directory. */
  baseDirOf(parent, state) {
    if (parent === null) return this.directory;
    const record = state.tasks.find((item) => item.task.id === parent);
    if (!record) throw new TaskError("invalid_parent", `Parent ${parent} does not exist.`);
    return record.path;
  }
  async createFolder(title, id, baseDir) {
    const candidates = [taskFolderName(title), ...ID_LENGTHS.map((length) => taskFolderName(title, id, length))];
    for (const folder of candidates) {
      const dirPath = join2(baseDir, folder);
      try {
        await mkdir(dirPath, { mode: 493 });
        return dirPath;
      } catch (error) {
        if (code(error) !== "EEXIST") throw error;
      }
    }
    throw new TaskError("filename_conflict", "Could not find a unique task folder name.");
  }
  validateParent(task, state) {
    const message = parentError(task, [...state.tasks.filter((record) => record.task.id !== task.id).map((record) => record.task), task]);
    if (message) throw new TaskError("invalid_parent", message);
  }
  async checkVersion(id, expectedVersion) {
    return this.readCurrent(id, { version: expectedVersion });
  }
  /** Rename a task folder and keep it inside the folder of its current parent. */
  async placeFolder(currentPath, title, id, baseDir) {
    if (within(currentPath, baseDir)) throw new TaskError("invalid_parent", "A task folder cannot move inside itself.");
    const candidates = [taskFolderName(title), ...ID_LENGTHS.map((length) => taskFolderName(title, id, length))];
    for (const folder of candidates) {
      const target = join2(baseDir, folder);
      if (target === currentPath) return currentPath;
      try {
        await lstat(target);
        continue;
      } catch (error) {
        if (code(error) !== "ENOENT") throw error;
      }
      await rename(currentPath, target);
      return target;
    }
    throw new TaskError("filename_conflict", "Could not find a unique task folder name.");
  }
  update(id, changes, expectedVersion) {
    return serialized(async () => {
      await this.prepare();
      validateChanges(changes);
      const current = await this.checkVersion(id, expectedVersion);
      const normalizedChanges = { ...changes };
      if (normalizedChanges.code !== void 0) {
        if (typeof normalizedChanges.code !== "string") {
          throw new TaskError("invalid_document", "Task code must be a string.");
        }
        const trimmed = normalizeTaskCode(normalizedChanges.code);
        if (!trimmed) {
          normalizedChanges.code = void 0;
        } else {
          validateTaskCode(trimmed);
          normalizedChanges.code = trimmed;
        }
      }
      const nextTask = { ...current.task, ...normalizedChanges };
      if (changes.code !== void 0 && normalizedChanges.code === void 0) {
        delete nextTask.code;
      }
      validateTask(nextTask);
      const state = await this.scan();
      this.validateParent(nextTask, state);
      if (nextTask.code !== void 0) {
        assertUniqueExplicitCode(state.tasks.map((record) => record.task), nextTask.code, id);
      }
      let dirPath = current.path;
      const baseDir = nextTask.parent === current.task.parent ? dirname(current.path) : this.baseDirOf(nextTask.parent, state);
      if (baseDir !== dirname(current.path) || changes.title !== void 0 && changes.title !== current.task.title) {
        dirPath = await this.placeFolder(current.path, nextTask.title, nextTask.id, baseDir);
      }
      const meta = {
        taskmd: 1,
        id: nextTask.id,
        parent: nextTask.parent,
        order: nextTask.order,
        archived: nextTask.archived,
        ...nextTask.code !== void 0 ? { code: nextTask.code } : {},
        ...nextTask.summary !== void 0 ? { summary: nextTask.summary } : {}
      };
      const rawMeta = serializeMeta(meta);
      await atomicWrite(join2(dirPath, TASK_META_FILE), rawMeta);
      const body = nextTask.body;
      if (changes.body !== void 0) {
        const readmePath = join2(dirPath, TASK_README_FILE);
        if (body.length === 0) {
          await unlink(readmePath).catch((error) => {
            if (code(error) !== "ENOENT") throw error;
          });
        } else {
          await atomicWrite(readmePath, body);
        }
      }
      const updated = {
        task: { ...nextTask, title: basename(dirPath) },
        version: versionOf(basename(dirPath), rawMeta, body),
        path: dirPath
      };
      this.notify();
      return updated;
    });
  }
  /** Deleting a task moves its folder and whole subtree into `<Home>/deleted/<timestamp>`. */
  remove(id, expectedVersion) {
    return serialized(async () => {
      await this.prepare();
      let current;
      try {
        current = await this.checkVersion(id, expectedVersion);
      } catch (error) {
        if (!(error instanceof TaskError) || error.code !== "not_found") throw error;
        const data2 = await this.bindingData();
        const key2 = this.bindingKey();
        data2[key2] = (data2[key2] ?? []).filter((binding) => binding.taskId !== id);
        await writeJson(join2(this.localDirectory, "bindings.json"), data2);
        this.notify();
        return [id];
      }
      const state = await this.scan();
      if (state.diagnostics.length) throw new TaskError("invalid_structure", "Resolve task diagnostics before deleting; descendants cannot be safely determined.", state.diagnostics);
      const doomed = /* @__PURE__ */ new Set([id]);
      for (let growing = true; growing; ) {
        growing = false;
        for (const record of state.tasks) {
          if (record.task.parent !== null && doomed.has(record.task.parent) && !doomed.has(record.task.id)) {
            doomed.add(record.task.id);
            growing = true;
          }
        }
      }
      const insideDoomed = /* @__PURE__ */ __name((record) => state.tasks.some((other) => other.path !== record.path && doomed.has(other.task.id) && within(other.path, record.path)), "insideDoomed");
      for (let growing = true; growing; ) {
        growing = false;
        for (const record of state.tasks) {
          if (!doomed.has(record.task.id) && insideDoomed(record)) {
            doomed.add(record.task.id);
            growing = true;
          }
        }
      }
      const roots = state.tasks.filter((record) => doomed.has(record.task.id) && !insideDoomed(record));
      const data = await this.bindingData();
      const key = this.bindingKey();
      data[key] = (data[key] ?? []).filter((binding) => !doomed.has(binding.taskId));
      await this.checkVersion(id, expectedVersion);
      const trash = await this.trashRoot();
      for (const record of roots) await this.moveToTrash(record, trash);
      await writeJson(join2(this.localDirectory, "bindings.json"), data);
      this.notify();
      return [...doomed];
    });
  }
  /** The trash lives next to the task folders so a move stays on the same filesystem. */
  async trashRoot() {
    const root = join2(this.directory, DELETED_DIRECTORY);
    await mkdir(root, { recursive: true, mode: 448 });
    return root;
  }
  /** Keep the task folder name; a previously deleted task with the same name gets its short ID appended. */
  async moveToTrash(record, trash) {
    const name = basename(record.path);
    const candidates = [name, `${name}--${record.task.id.slice(0, 8)}`, `${name}--${record.task.id.slice(0, 8)}-${randomUUID().slice(0, 4)}`];
    for (const candidate of candidates) {
      const target = join2(trash, candidate);
      try {
        await lstat(target);
        continue;
      } catch (error) {
        if (code(error) !== "ENOENT") throw error;
      }
      await rename(record.path, target);
      return;
    }
    throw new TaskError("trash_unavailable", "Could not find a free name under deleted/.");
  }
  /** Stable partition key for local state tied to the current task directory. */
  homeKey() {
    return this.directory ? this.bindingKey() : "";
  }
  bindingKey() {
    return hash(this.directory);
  }
  async bindingData() {
    const data = await json(join2(this.localDirectory, "bindings.json")) ?? {};
    if (!object2(data)) throw new TaskError("invalid_local_data", "Bindings must be a JSON object.");
    for (const [key, items] of Object.entries(data)) {
      if (!/^[a-f0-9]{64}$/.test(key) || !Array.isArray(items) || items.some((item) => !object2(item) || typeof item.taskId !== "string" || !UUID.test(item.taskId) || typeof item.sessionId !== "string" || !item.sessionId.trim() || typeof item.createdAt !== "string" || item.lastOpenedAt !== void 0 && typeof item.lastOpenedAt !== "string")) {
        throw new TaskError("invalid_local_data", "Invalid session bindings.");
      }
    }
    return data;
  }
  bindings(taskId) {
    return serialized(async () => {
      await this.prepare();
      if (!this.directory) return [];
      if (taskId !== void 0) validateId(taskId);
      return ((await this.bindingData())[this.bindingKey()] ?? []).filter((item) => taskId === void 0 || item.taskId === taskId);
    });
  }
  /** The Task that currently owns one Session in this Home, if any. */
  taskForSession(id) {
    return serialized(async () => {
      await this.prepare();
      if (!this.directory) return void 0;
      assertSessionId(id);
      return (await this.bindingData())[this.bindingKey()]?.find((item) => item.sessionId === id)?.taskId;
    });
  }
  bind(taskId, id) {
    return serialized(async () => {
      await this.prepare();
      await this.readCurrent(taskId);
      assertSessionId(id);
      const data = await this.bindingData();
      const key = this.bindingKey();
      const items = data[key] ?? [];
      const previous = items.find((item) => item.sessionId === id);
      if (previous?.taskId === taskId) return;
      data[key] = [...items.filter((item) => item.sessionId !== id), { taskId, sessionId: id, createdAt: (/* @__PURE__ */ new Date()).toISOString() }];
      await writeJson(join2(this.localDirectory, "bindings.json"), data);
      this.notify();
    });
  }
  unbind(taskId, id) {
    return serialized(async () => {
      await this.prepare();
      this.configured();
      validateId(taskId);
      assertSessionId(id);
      const data = await this.bindingData();
      const key = this.bindingKey();
      data[key] = (data[key] ?? []).filter((item) => item.taskId !== taskId || item.sessionId !== id);
      await writeJson(join2(this.localDirectory, "bindings.json"), data);
      this.notify();
    });
  }
  touch(id) {
    return serialized(async () => {
      await this.prepare();
      assertSessionId(id);
      if (!this.directory) return false;
      const data = await this.bindingData();
      const binding = (data[this.bindingKey()] ?? []).find((item) => item.sessionId === id);
      if (!binding) return false;
      binding.lastOpenedAt = (/* @__PURE__ */ new Date()).toISOString();
      await writeJson(join2(this.localDirectory, "bindings.json"), data);
      this.notify();
      return true;
    });
  }
  attachment(id, href) {
    return serialized(async () => {
      await this.prepare();
      const task = await this.readCurrent(id);
      if (typeof href !== "string" || !href) throw new TaskError("invalid_attachment", "Attachment must be a relative path.");
      let pathname;
      try {
        pathname = decodeURIComponent(href.split(/[?#]/, 1)[0]);
      } catch {
        throw new TaskError("invalid_attachment", "Invalid attachment path encoding.");
      }
      if (!pathname || isAbsolute2(pathname) || /^[a-z][a-z0-9+.-]*:/i.test(pathname) || /[\\\0]/.test(pathname)) {
        throw new TaskError("invalid_attachment", "Attachment must be a relative path.");
      }
      const candidate = resolve(task.path, pathname);
      if (!within(this.home, candidate)) throw new TaskError("path_outside_home", "Attachment must stay within Home.");
      const path = await realpath(candidate);
      if (!within(this.home, path)) throw new TaskError("path_outside_home", "Attachment symlink escapes Home.");
      await this.assertDirectory();
      const extension = extname(path).toLowerCase();
      const images = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif", ".webp": "image/webp", ".avif": "image/avif" };
      const texts = { ".md": "text/markdown", ".txt": "text/plain", ".json": "application/json", ".csv": "text/csv", ".log": "text/plain", ".yaml": "text/plain", ".yml": "text/plain" };
      const mime = images[extension] ?? texts[extension];
      if (!mime) throw new TaskError("unsupported_attachment", "Supported attachments are raster images and text files.");
      const data = await bytes(path, MAX_ATTACHMENT);
      if (images[extension]) return { path, mime, dataUrl: `data:${mime};base64,${data.toString("base64")}` };
      let content;
      try {
        content = utf82.decode(data);
      } catch {
        throw new TaskError("invalid_encoding", "Text attachment must contain UTF-8.");
      }
      return { path, mime, content };
    });
  }
};

// src/agy/cdp-composer.ts
import { existsSync as existsSync2, readFileSync as readFileSync2 } from "node:fs";
import { homedir } from "node:os";
import { join as join4 } from "node:path";

// src/core/prompt.ts
function initialPrompt(record) {
  return `\u4EFB\u52A1\uFF1A${record.task.title}
\u4EFB\u52A1\u76EE\u5F55\uFF1A${record.path}
\u8BF7\u5148\u9605\u8BFB\u8BE5\u76EE\u5F55\u4E0B\u7684 README.md \u4E0E\u5176\u4E2D\u7684\u6750\u6599\u3002`;
}
__name(initialPrompt, "initialPrompt");

// src/ui/shared.ts
var import_react = __toESM(require_react(), 1);
var compareTasks = /* @__PURE__ */ __name((a, b) => a.order - b.order || a.id.localeCompare(b.id), "compareTasks");

// src/ui/outline-model.ts
function outlineRows(records, collapsed = /* @__PURE__ */ new Set(), showArchived = false, query = "") {
  const tasks = records.map((record) => record.task);
  const codes = resolveTaskCodes(tasks);
  const byId = new Map(tasks.map((task) => [task.id, task]));
  const visible = tasks.filter((task) => {
    const seen = /* @__PURE__ */ new Set();
    let cursor = task;
    while (cursor && !seen.has(cursor.id)) {
      if (!showArchived && cursor.archived) return false;
      seen.add(cursor.id);
      cursor = cursor.parent ? byId.get(cursor.parent) : void 0;
    }
    return true;
  });
  const matching = /* @__PURE__ */ new Set();
  const needle = query.trim().toLocaleLowerCase();
  for (const task of visible) if (`${codes.get(task.id) ?? ""} ${task.title} ${task.id}`.toLocaleLowerCase().includes(needle)) {
    let cursor = task;
    while (cursor && !matching.has(cursor.id)) {
      matching.add(cursor.id);
      cursor = cursor.parent ? byId.get(cursor.parent) : void 0;
    }
  }
  const children = /* @__PURE__ */ new Map();
  for (const task of visible) if (matching.has(task.id)) {
    const parent = task.parent && byId.has(task.parent) ? task.parent : null;
    children.set(parent, [...children.get(parent) ?? [], task]);
  }
  const rows = [];
  const visited = /* @__PURE__ */ new Set();
  const visit = /* @__PURE__ */ __name((parent, depth) => {
    for (const task of (children.get(parent) ?? []).sort(compareTasks)) {
      if (visited.has(task.id)) continue;
      visited.add(task.id);
      rows.push({ task, code: codes.get(task.id) ?? "", depth, hasChildren: !!children.get(task.id)?.length });
      if (query || !collapsed.has(task.id)) visit(task.id, depth + 1);
    }
  }, "visit");
  visit(null, 0);
  return rows;
}
__name(outlineRows, "outlineRows");

// src/agy/composer-script.ts
function scriptDigest(source) {
  let hash2 = 2166136261;
  for (let i = 0; i < source.length; i += 1) {
    hash2 ^= source.charCodeAt(i);
    hash2 = Math.imul(hash2, 16777619);
  }
  return (hash2 >>> 0).toString(36);
}
__name(scriptDigest, "scriptDigest");
function buildComposerInjectionScript() {
  const body = `(function () {
  var SCRIPT_VERSION = '__TASKMD_SCRIPT_VERSION__';
  if (window.__taskmdComposerVersion === SCRIPT_VERSION && window.__taskmdComposerMounted) {
    if (typeof window.__taskmdRefresh === 'function') window.__taskmdRefresh();
    return;
  }
  function boot() {
    if (window.__taskmdComposerVersion === SCRIPT_VERSION && window.__taskmdComposerMounted) {
      if (typeof window.__taskmdRefresh === 'function') window.__taskmdRefresh();
      return;
    }
    if (!document.body) return;
    if (typeof window.__taskmdCleanup === 'function') {
      try { window.__taskmdCleanup(); } catch (_) {}
    } else if (window.__taskmdComposerMounted) {
      try {
        document.querySelectorAll('[data-taskmd-composer-mount="1"], [data-taskmd-sidebar-badge="1"], .taskmd-cp-menu').forEach(function (n) {
          if (n.parentNode) n.parentNode.removeChild(n);
        });
      } catch (_) {}
    }
    window.__taskmdComposerVersion = SCRIPT_VERSION;
    window.__taskmdComposerMounted = true;

  var PENDING_KEY = 'taskmd:pendingTaskId';
  var PENDING_ARMED_KEY = 'taskmd:pendingArmedAt';
  var TRIGGER_SELECTOR = '[data-testid="model-selector-trigger"], button[aria-label^="Select model"]';
  var TASKMD_TAB_ID = 'sidecar__taskmd/taskmd__/';
  var seq = 0;
  var pendingCalls = new Map();
  var cachedState = { tasks: [], taskCodes: {}, taskTitles: {}, bindings: [], sessionTitles: {} };
  var cachedPrefs = { autoOpenSidePanel: false };
  var autoOpenedCids = new Set();
  var sidePanelTimer = null;
  var openMenu = null;
  var bindingInFlight = false;
  var disposed = false;
  var fillQueue = Promise.resolve();
  var latestFillSeq = 0;
  var sidebarPass = 0;
  var lastStateRefreshAt = 0;

  function visibleEl(el) {
    return Boolean(
      el &&
      el.isConnected &&
      !el.closest('[hidden],[inert]') &&
      el.getClientRects().length > 0 &&
      getComputedStyle(el).visibility !== 'hidden'
    );
  }

  function currentConversationId(anchor) {
    if (anchor && anchor.isConnected) {
      for (var el = anchor, hops = 0; el && el !== document.body && hops < 32; el = el.parentElement, hops++) {
        var cid = el.getAttribute && el.getAttribute('data-cascade-id');
        if (cid && cid.trim()) return cid.trim();
      }
    }
    var m = location.pathname.match(/^\\/c\\/([a-zA-Z0-9_-]+)/);
    return m ? m[1] : '';
  }

  function callBridge(action, payload) {
    return new Promise(function (resolve, reject) {
      if (typeof window.__taskmdBridge !== 'function') {
        reject(new Error('Taskmd bridge unavailable'));
        return;
      }
      var id = ++seq;
      var timer = setTimeout(function () {
        pendingCalls.delete(id);
        reject(new Error('Taskmd bridge timeout'));
      }, 6000);
      pendingCalls.set(id, { resolve: resolve, reject: reject, timer: timer });
      try {
        window.__taskmdBridge(JSON.stringify({ id: id, action: action, payload: payload || {} }));
      } catch (err) {
        clearTimeout(timer);
        pendingCalls.delete(id);
        reject(err);
      }
    });
  }

  window.__taskmdResolve = function (id, ok, result) {
    var entry = pendingCalls.get(id);
    if (!entry) return;
    clearTimeout(entry.timer);
    pendingCalls.delete(id);
    if (ok) entry.resolve(result);
    else entry.reject(new Error((result && result.error) || 'Taskmd bridge error'));
  };

  function getPendingTaskId() {
    try { return sessionStorage.getItem(PENDING_KEY) || ''; } catch (_) { return ''; }
  }
  function getPendingArmedAt() {
    try {
      var raw = sessionStorage.getItem(PENDING_ARMED_KEY);
      var n = raw ? Number(raw) : NaN;
      return Number.isFinite(n) ? n : undefined;
    } catch (_) { return undefined; }
  }
  function setPendingTaskId(taskId) {
    try {
      if (taskId) {
        sessionStorage.setItem(PENDING_KEY, taskId);
        sessionStorage.setItem(PENDING_ARMED_KEY, String(Date.now()));
      } else {
        sessionStorage.removeItem(PENDING_KEY);
        sessionStorage.removeItem(PENDING_ARMED_KEY);
      }
    } catch (_) {}
  }

  function activeTaskForCurrentView(cid) {
    if (cid) {
      var binding = (cachedState.bindings || []).find(function (b) { return b.sessionId === cid; });
      if (!binding) return null;
      return (cachedState.tasks || []).find(function (t) { return t.id === binding.taskId; }) || { id: binding.taskId, title: binding.taskId.slice(0, 8) };
    }
    var pendingId = getPendingTaskId();
    if (!pendingId) return null;
    return (cachedState.tasks || []).find(function (t) { return t.id === pendingId; }) || null;
  }

  async function maybeAutoBindDraft() {
    var cid = currentConversationId();
    var pendingId = getPendingTaskId();
    if (!cid || !pendingId || bindingInFlight) return;
    bindingInFlight = true;
    try {
      var armedAt = getPendingArmedAt();
      var res = await callBridge('autoBind', armedAt !== undefined ? { taskId: pendingId, sessionId: cid, armedAt: armedAt } : { taskId: pendingId, sessionId: cid });
      if (res && (res.bound || res.skipped)) {
        setPendingTaskId('');
      }
      await refreshState();
    } catch (_) {
    } finally {
      bindingInFlight = false;
    }
  }

  function isTaskmdTabActive() {
    try {
      return new URLSearchParams(location.search).get('tab') === TASKMD_TAB_ID;
    } catch (_) {
      return false;
    }
  }

  function clickTaskmdTabIfPresent() {
    var tabBtn = document.querySelector('button[data-tab-id="' + TASKMD_TAB_ID + '"]');
    if (!tabBtn) return false;
    tabBtn.click();
    return true;
  }

  function stopSidePanelTimer() {
    if (sidePanelTimer !== null) {
      clearInterval(sidePanelTimer);
      sidePanelTimer = null;
    }
  }

  function maybeAutoOpenSidePanel() {
    if (disposed || document.hidden || !cachedPrefs.autoOpenSidePanel) return;
    var cid = currentConversationId();
    if (!cid || autoOpenedCids.has(cid)) return;
    var toggleBtn = document.querySelector('button[data-testid="toggle-aux-sidebar"]');
    if (!toggleBtn) return;
    autoOpenedCids.add(cid);
    if (toggleBtn.getAttribute('aria-expanded') === 'false') {
      toggleBtn.click();
    }
    if (isTaskmdTabActive() || clickTaskmdTabIfPresent()) return;
    stopSidePanelTimer();
    var attempts = 0;
    sidePanelTimer = setInterval(function () {
      attempts += 1;
      if (disposed || document.hidden || currentConversationId() !== cid || !cachedPrefs.autoOpenSidePanel) {
        stopSidePanelTimer();
        return;
      }
      if (isTaskmdTabActive() || clickTaskmdTabIfPresent() || attempts >= 20) {
        stopSidePanelTimer();
      }
    }, 80);
  }

  async function refreshPrefs() {
    try {
      var next = await callBridge('getPrefs', {});
      if (next && typeof next === 'object') {
        cachedPrefs = { autoOpenSidePanel: Boolean(next.autoOpenSidePanel) };
        maybeAutoOpenSidePanel();
      }
    } catch (_) {}
  }

  async function refreshState() {
    lastStateRefreshAt = Date.now();
    try {
      var next = await callBridge('getState', {});
      if (next && Array.isArray(next.tasks)) {
        cachedState = next;
        updateAllPills();
        syncSidebarBadges();
      }
    } catch (_) {}
  }

  window.__taskmdRefresh = function () {
    void refreshState();
    void refreshPrefs();
  };
  window.__taskmdNotify = function () {
    void refreshState();
  };
  window.__taskmdSetPrefs = function (prefs) {
    if (prefs && typeof prefs === 'object') {
      cachedPrefs = { autoOpenSidePanel: Boolean(prefs.autoOpenSidePanel) };
      if (!cachedPrefs.autoOpenSidePanel) stopSidePanelTimer();
      else maybeAutoOpenSidePanel();
    }
  };

  function ensureStyles() {
    if (!document.head) return;
    var existing = document.getElementById('taskmd-composer-style');
    if (existing) {
      if (existing.textContent && existing.textContent.indexOf('.taskmd-sb-code') !== -1) return;
      if (existing.parentNode) existing.parentNode.removeChild(existing);
    }
    var style = document.createElement('style');
    style.id = 'taskmd-composer-style';
    style.textContent = [
      '.taskmd-cp-wrap{position:relative;display:inline-flex;align-items:center;margin-inline-start:4px;font-family:inherit}',
      '.taskmd-cp-btn{display:inline-flex;align-items:center;gap:4px;height:24px;padding:0 8px;border-radius:999px;border:1px solid var(--border,rgba(128,128,128,.28));background:transparent;color:var(--muted-foreground,inherit);font-size:12px;line-height:1;cursor:pointer;max-width:180px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.taskmd-cp-btn:hover{background:var(--accent,rgba(128,128,128,.12));color:var(--foreground,inherit)}',
      '.taskmd-cp-btn.is-active{border-color:var(--primary,#557ee8);color:var(--foreground,inherit);background:color-mix(in srgb,var(--primary,#557ee8) 12%,transparent)}',
      '.taskmd-cp-code{display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;height:16px;padding:0 4px;border:1px solid color-mix(in srgb,var(--primary,#557ee8) 45%,var(--border,rgba(128,128,128,.45)));border-radius:4px;background:color-mix(in srgb,var(--primary,#557ee8) 10%,transparent);color:var(--foreground,inherit);font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:10px;font-weight:600;line-height:1;white-space:nowrap}',
      '.taskmd-cp-label{overflow:hidden;text-overflow:ellipsis}',
      '.taskmd-cp-menu{position:fixed;z-index:99999;min-width:240px;max-width:320px;max-height:300px;display:flex;flex-direction:column;border-radius:10px;border:1px solid var(--border,rgba(128,128,128,.3));background:var(--popover,var(--background,#1e1e1e));color:var(--popover-foreground,var(--foreground,#eee));box-shadow:0 10px 28px rgba(0,0,0,.28);padding:6px;gap:4px}',
      '.taskmd-cp-search{width:100%;box-sizing:border-box;padding:5px 8px;border-radius:6px;border:1px solid var(--border,rgba(128,128,128,.28));background:transparent;color:inherit;font-size:12px;outline:none}',
      '.taskmd-cp-list{overflow:auto;max-height:210px;display:flex;flex-direction:column;gap:2px}',
      '.taskmd-cp-item{display:flex;align-items:center;justify-content:flex-start;gap:6px;width:100%;text-align:left;padding:5px 8px;border:0;border-radius:6px;background:transparent;color:inherit;font-size:12px;cursor:pointer}',
      '.taskmd-cp-item:hover{background:var(--accent,rgba(128,128,128,.15))}',
      '.taskmd-cp-item.is-selected{background:color-mix(in srgb,var(--primary,#557ee8) 18%,transparent);font-weight:600}',
      '.taskmd-cp-item-title{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.taskmd-cp-empty{padding:8px;font-size:12px;opacity:.65;text-align:center}',
      '.taskmd-cp-clear{border-top:1px solid var(--border,rgba(128,128,128,.2));margin-top:2px;padding-top:4px}',
      '.taskmd-sb-code{display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;box-sizing:border-box;height:18px;padding:0 5px;margin-inline-end:6px;border:1px solid color-mix(in srgb,var(--primary,#557ee8) 45%,var(--border,rgba(128,128,128,.45)));border-radius:4px;background:color-mix(in srgb,var(--primary,#557ee8) 10%,transparent);color:var(--foreground,inherit);font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:10.5px;font-weight:600;line-height:1;letter-spacing:.01em;white-space:nowrap;vertical-align:middle;pointer-events:none;user-select:none}'
    ].join('');
    document.head.appendChild(style);
  }

  function closeMenu() {
    if (openMenu && openMenu.parentNode) openMenu.parentNode.removeChild(openMenu);
    openMenu = null;
  }

  function findComposerInput(anchor) {
    var card = anchor && anchor.closest ? anchor.closest('[data-testid="agent-input-box"], .surface-composer-card') : null;
    var root = card || document;
    var candidates = root.querySelectorAll('[contenteditable="true"], [contenteditable=""], [role="textbox"][contenteditable], textarea');
    for (var i = 0; i < candidates.length; i++) {
      var el = candidates[i];
      if (el.closest && el.closest('.taskmd-cp-menu')) continue;
      if (!visibleEl(el)) continue;
      if (el.disabled || el.readOnly) continue;
      return el;
    }
    return null;
  }

  function readComposerText(el) {
    if (!el) return '';
    if (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') return el.value || '';
    return el.innerText || el.textContent || '';
  }

  function placeCaretAtEnd(el) {
    el.focus();
    if (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') {
      var len = (el.value || '').length;
      if (typeof el.setSelectionRange === 'function') el.setSelectionRange(len, len);
      return;
    }
    var sel = window.getSelection && window.getSelection();
    if (!sel) return;
    var range = document.createRange();
    range.selectNodeContents(el);
    range.collapse(false);
    sel.removeAllRanges();
    sel.addRange(range);
  }

  function waitForDomSettle(ms) {
    return new Promise(function (resolve) {
      setTimeout(resolve, ms || 50);
    });
  }

  async function insertTextIntoComposer(el, text, marker) {
    if (!el || !text) return false;
    if (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') {
      var proto = el.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
      var desc = Object.getOwnPropertyDescriptor(proto, 'value');
      var setter = desc && desc.set;
      var nextVal = (el.value || '') + text;
      if (setter) setter.call(el, nextVal);
      else el.value = nextVal;
      placeCaretAtEnd(el);
      el.dispatchEvent(new Event('input', { bubbles: true }));
      return true;
    }

    var before = readComposerText(el).trim();
    var didInsert = function () {
      var after = readComposerText(el).trim();
      if (marker && after.indexOf(marker) !== -1) return true;
      return after !== before && after.length > before.length;
    };

    try {
      placeCaretAtEnd(el);
      if (typeof DataTransfer === 'function' && typeof ClipboardEvent === 'function') {
        var dt = new DataTransfer();
        dt.setData('text/plain', text);
        var pasteEv = new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: dt });
        el.dispatchEvent(pasteEv);
        if (didInsert()) return true;
        await waitForDomSettle(50);
        if (disposed || didInsert()) return !disposed;
        if (pasteEv.defaultPrevented) {
          await waitForDomSettle(60);
          if (disposed || didInsert()) return !disposed;
        }
      }
    } catch (_) {}

    if (disposed || didInsert()) return !disposed;

    try {
      placeCaretAtEnd(el);
      if (typeof document.execCommand === 'function') {
        document.execCommand('insertText', false, text);
        if (didInsert()) return true;
        await waitForDomSettle(50);
        if (disposed || didInsert()) return !disposed;
      }
    } catch (_) {}

    if (disposed || didInsert()) return !disposed;

    try {
      placeCaretAtEnd(el);
      await callBridge('insertText', { text: text });
      if (didInsert()) return true;
      await waitForDomSettle(50);
      return didInsert();
    } catch (_) {
      return false;
    }
  }

  function autoFillPrompt(anchor, taskId) {
    var mySeq = ++latestFillSeq;
    fillQueue = fillQueue.then(async function () {
      try {
        if (disposed || mySeq !== latestFillSeq) return;
        var res = await callBridge('getPrompt', { taskId: taskId });
        if (disposed || mySeq !== latestFillSeq) return;
        if (!res || typeof res.prompt !== 'string' || !res.prompt) return;
        if (currentConversationId(anchor) || getPendingTaskId() !== taskId) return;
        var input = findComposerInput(anchor);
        if (!input) return;
        var current = readComposerText(input);
        if (res.marker && current.indexOf(res.marker) !== -1) return;
        var toInsert = current.trim() ? ('\\n\\n' + res.prompt) : res.prompt;
        await insertTextIntoComposer(input, toInsert, res.marker);
      } catch (_) {}
    });
    return fillQueue;
  }

  function renderMenu(anchor) {
    closeMenu();
    var cid = currentConversationId(anchor);
    var active = activeTaskForCurrentView(cid);
    var rect = anchor.getBoundingClientRect();
    var menu = document.createElement('div');
    menu.className = 'taskmd-cp-menu';
    menu.style.left = Math.max(8, Math.min(rect.left, window.innerWidth - 260)) + 'px';
    menu.style.bottom = Math.max(12, window.innerHeight - rect.top + 6) + 'px';

    var search = document.createElement('input');
    search.className = 'taskmd-cp-search';
    search.type = 'search';
    search.placeholder = cid ? '\u5173\u8054\u5F53\u524D\u4F1A\u8BDD\u5230\u4EFB\u52A1\u2026' : '\u9009\u62E9\u53D1\u9001\u540E\u81EA\u52A8\u7ED1\u5B9A\u7684\u4EFB\u52A1\u2026';
    menu.appendChild(search);

    var list = document.createElement('div');
    list.className = 'taskmd-cp-list';
    menu.appendChild(list);

    function drawList(filter) {
      list.innerHTML = '';
      var raw = (filter || '').trim();
      var q = raw.toLowerCase();
      var allTasks = cachedState.tasks || [];
      var tasks = allTasks.filter(function (t) {
        if (!q) return true;
        var haystack = ((t.code || '') + ' ' + (t.title || '')).toLowerCase();
        return haystack.indexOf(q) !== -1;
      });
      var hasExact = raw && allTasks.some(function (t) { return t.title.toLowerCase() === q; });
      if (raw && !hasExact) {
        var createBtn = document.createElement('button');
        createBtn.type = 'button';
        createBtn.className = 'taskmd-cp-item';
        var createSpan = document.createElement('span');
        createSpan.className = 'taskmd-cp-item-title';
        createSpan.textContent = '+ \u65B0\u5EFA\u4EFB\u52A1\u6587\u4EF6\u5939\u300C' + raw + '\u300D\u5E76\u5173\u8054';
        createBtn.appendChild(createSpan);
        createBtn.addEventListener('click', async function (e) {
          e.stopPropagation();
          closeMenu();
          try {
            var res = await callBridge('create', cid ? { title: raw, sessionId: cid } : { title: raw });
            if (!cid && res && res.task && res.task.id) {
              setPendingTaskId(res.task.id);
              updateAllPills();
              void autoFillPrompt(anchor, res.task.id);
            }
            await refreshState();
          } catch (_) {}
        });
        list.appendChild(createBtn);
      }
      if (!tasks.length && !raw) {
        var empty = document.createElement('div');
        empty.className = 'taskmd-cp-empty';
        empty.textContent = allTasks.length ? '\u65E0\u5339\u914D\u4EFB\u52A1' : '\u5C1A\u672A\u914D\u7F6E Home \u6216\u6682\u65E0\u4EFB\u52A1';
        list.appendChild(empty);
        return;
      }
      tasks.forEach(function (task) {
        var btn = document.createElement('button');
        btn.type = 'button';
        var selected = Boolean(active && active.id === task.id);
        btn.className = 'taskmd-cp-item' + (selected ? ' is-selected' : '');
        if (!raw && typeof task.depth === 'number' && task.depth > 0) {
          btn.style.paddingLeft = (8 + Math.min(task.depth, 4) * 12) + 'px';
        }
        if (task.path) {
          btn.title = (cid && active && !selected) ? ('\u70B9\u51FB\u6539\u7ED1\u5230\u6B64\u4EFB\u52A1\\n' + task.path) : task.path;
        }
        if (task.code) {
          var codeSpan = document.createElement('span');
          codeSpan.className = 'taskmd-cp-code';
          codeSpan.textContent = task.code;
          btn.appendChild(codeSpan);
        }
        var span = document.createElement('span');
        span.className = 'taskmd-cp-item-title';
        span.textContent = task.title;
        btn.appendChild(span);
        btn.addEventListener('click', async function (e) {
          e.stopPropagation();
          closeMenu();
          if (cid) {
            await callBridge('bind', { taskId: task.id, sessionId: cid }).catch(function () {});
            await refreshState();
          } else {
            setPendingTaskId(task.id);
            updateAllPills();
            void autoFillPrompt(anchor, task.id);
          }
        });
        list.appendChild(btn);
      });
    }

    search.addEventListener('input', function () { drawList(search.value); });
    drawList('');

    if (active) {
      var clearWrap = document.createElement('div');
      clearWrap.className = 'taskmd-cp-clear';
      var clearBtn = document.createElement('button');
      clearBtn.type = 'button';
      clearBtn.className = 'taskmd-cp-item';
      clearBtn.textContent = cid ? '\u89E3\u9664\u5F53\u524D\u4EFB\u52A1\u5173\u8054' : '\u53D6\u6D88\u5F85\u7ED1\u5B9A\u4EFB\u52A1';
      clearBtn.addEventListener('click', async function (e) {
        e.stopPropagation();
        closeMenu();
        if (cid) {
          await callBridge('unbind', { taskId: active.id, sessionId: cid }).catch(function () {});
          await refreshState();
        } else {
          setPendingTaskId('');
          updateAllPills();
        }
      });
      clearWrap.appendChild(clearBtn);
      menu.appendChild(clearWrap);
    }

    menu.addEventListener('click', function (e) { e.stopPropagation(); });
    document.body.appendChild(menu);
    openMenu = menu;
    setTimeout(function () { search.focus(); }, 0);
  }

  function updatePillElement(wrap) {
    var btn = wrap.querySelector('.taskmd-cp-btn');
    var label = wrap.querySelector('.taskmd-cp-label');
    if (!btn || !label) return;
    var cid = currentConversationId(wrap);
    var active = activeTaskForCurrentView(cid);
    var codeEl = wrap.querySelector('.taskmd-cp-code');
    if (active) {
      var codeText = active.code || (cachedState.taskCodes && cachedState.taskCodes[active.id]) || '';
      btn.classList.add('is-active');
      if (codeText) {
        if (!codeEl) {
          codeEl = document.createElement('span');
          codeEl.className = 'taskmd-cp-code';
          btn.insertBefore(codeEl, label);
        }
        codeEl.textContent = codeText;
      } else if (codeEl && codeEl.parentNode) {
        codeEl.parentNode.removeChild(codeEl);
      }
      label.textContent = cid ? active.title : (active.title + ' (\u5F85\u7ED1\u5B9A)');
      var codePrefix = codeText ? ('[' + codeText + '] ') : '';
      var pathSuffix = active.path ? ('\\n\u76EE\u5F55\uFF1A' + active.path) : '';
      btn.title = (cid ? ('\u5F53\u524D\u5DF2\u5173\u8054\u4EFB\u52A1\uFF1A' + codePrefix + active.title) : ('\u53D1\u9001\u6D88\u606F\u540E\u81EA\u52A8\u7ED1\u5B9A\u5230\uFF1A' + codePrefix + active.title)) + pathSuffix;
    } else {
      btn.classList.remove('is-active');
      if (codeEl && codeEl.parentNode) codeEl.parentNode.removeChild(codeEl);
      label.textContent = '\u5173\u8054\u4EFB\u52A1';
      btn.title = cid ? '\u5C06\u5F53\u524D\u4F1A\u8BDD\u5173\u8054\u5230 Taskmd \u4EFB\u52A1' : '\u9009\u62E9\u4EFB\u52A1\uFF08\u53D1\u9001\u6D88\u606F\u540E\u81EA\u52A8\u7ED1\u5B9A\uFF09';
    }
  }

  function buildBindingCodeMap() {
    var codeByTask = Object.create(null);
    var titleByTask = Object.create(null);
    var taskCodes = cachedState.taskCodes || {};
    var taskTitles = cachedState.taskTitles || {};
    Object.keys(taskCodes).forEach(function (id) {
      if (taskCodes[id]) codeByTask[id] = String(taskCodes[id]);
    });
    Object.keys(taskTitles).forEach(function (id) {
      if (taskTitles[id]) titleByTask[id] = String(taskTitles[id]);
    });
    (cachedState.tasks || []).forEach(function (t) {
      if (t && t.id) {
        if (t.code && !codeByTask[t.id]) codeByTask[t.id] = String(t.code);
        if (t.title && !titleByTask[t.id]) titleByTask[t.id] = String(t.title);
      }
    });
    var bySession = new Map();
    (cachedState.bindings || []).forEach(function (b) {
      if (!b || !b.sessionId || !b.taskId) return;
      var code = codeByTask[b.taskId];
      if (!code) return;
      bySession.set(b.sessionId, {
        sessionId: b.sessionId,
        taskId: b.taskId,
        code: code,
        taskTitle: titleByTask[b.taskId] || ''
      });
    });
    return bySession;
  }

  function isTaskmdOwnedNode(node) {
    if (!node || node.nodeType !== 1) return false;
    if (node.getAttribute) {
      if (node.getAttribute('data-taskmd-sidebar-badge') === '1') return true;
      if (node.getAttribute('data-taskmd-composer-mount') === '1') return true;
    }
    return Boolean(node.classList && node.classList.contains('taskmd-cp-menu'));
  }

  function isIgnoredSidebarTarget(el) {
    if (!el || !el.closest) return false;
    return Boolean(
      el.closest('[data-taskmd-sidebar-badge="1"], [data-taskmd-composer-mount="1"], .taskmd-cp-menu, [data-testid="agent-input-box"], .surface-composer-card, input, textarea, select, [contenteditable="true"], [contenteditable=""]')
    );
  }

  function safeRect(el) {
    if (!el || typeof el.getBoundingClientRect !== 'function') return null;
    try { return el.getBoundingClientRect(); } catch (_) { return null; }
  }

  function isSidebarGeometry(el, inExplicitSidebar) {
    var rect = safeRect(el);
    if (!rect) return true;
    if (rect.width === 0 && rect.height === 0) return false;
    if (rect.height < 12 || rect.height > 64) return false;
    if (inExplicitSidebar) return true;
    return rect.left >= -4 && rect.left < 460 && rect.right <= 560;
  }

  function readOwnText(el) {
    if (!el) return '';
    if (el.getAttribute && el.getAttribute('data-taskmd-sidebar-badge') === '1') return '';
    if (el.childNodes && el.childNodes.length) {
      var out = '';
      for (var i = 0; i < el.childNodes.length; i++) {
        var child = el.childNodes[i];
        if (child.nodeType === 3) out += child.nodeValue || '';
        else if (child.nodeType === 1) out += readOwnText(child);
      }
      return out.replace(/\\s+/g, ' ').trim();
    }
    var raw = String(el.textContent || '').replace(/\\s+/g, ' ').trim();
    if (el.querySelectorAll) {
      var badges = el.querySelectorAll('[data-taskmd-sidebar-badge="1"]');
      for (var j = 0; j < badges.length; j++) {
        var bText = String(badges[j].textContent || '').trim();
        if (bText && raw.indexOf(bText) === 0) raw = raw.slice(bText.length).trim();
      }
    }
    return raw;
  }

  function findSidebarRoot() {
    var headings = document.querySelectorAll('h1, h2, h3, div, span, p, header');
    for (var i = 0; i < headings.length; i++) {
      var h = headings[i];
      if (!visibleEl(h) || isIgnoredSidebarTarget(h)) continue;
      var txt = readOwnText(h);
      if (txt !== 'Conversations' && txt !== 'All Conversations') continue;
      var hRect = safeRect(h);
      if (hRect && (hRect.left > 420 || hRect.top > 300 || hRect.height > 48)) continue;
      var cur = h.parentElement;
      var best = cur;
      for (var hops = 0; cur && cur !== document.body && hops < 12; cur = cur.parentElement, hops++) {
        var tag = (cur.tagName || '').toUpperCase();
        var r = safeRect(cur);
        if (r && r.width > 560) break;
        if (tag === 'ASIDE' || tag === 'NAV' || (cur.getAttribute && cur.getAttribute('role') === 'navigation')) {
          return cur;
        }
        if (!r || r.height >= 160) best = cur;
      }
      if (best) return best;
    }
    var landmarks = document.querySelectorAll('aside, nav, [role="navigation"]');
    for (var k = 0; k < landmarks.length; k++) {
      var lm = landmarks[k];
      if (!visibleEl(lm)) continue;
      var lmRect = safeRect(lm);
      if (!lmRect || (lmRect.left < 160 && lmRect.width >= 140 && lmRect.width <= 560 && lmRect.height >= 160)) {
        return lm;
      }
    }
    return document.body;
  }

  function extractSessionIdFromEl(el, bindingBySession) {
    if (!el || !el.getAttribute) return '';
    var href = el.getAttribute('href');
    if (href) {
      var m = String(href).match(/\\/c\\/([a-zA-Z0-9_-]+)/);
      if (m && bindingBySession.has(m[1])) return m[1];
    }
    var directAttrs = ['data-cascade-id', 'data-conversation-id', 'data-session-id', 'data-id'];
    for (var i = 0; i < directAttrs.length; i++) {
      var val = el.getAttribute(directAttrs[i]);
      if (val && bindingBySession.has(String(val).trim())) return String(val).trim();
    }
    if (el.attributes && el.attributes.length) {
      for (var j = 0; j < el.attributes.length; j++) {
        var attr = el.attributes[j];
        if (!attr || !attr.name || attr.name.indexOf('data-') !== 0) continue;
        var v = String(attr.value || '').trim();
        if (v && bindingBySession.has(v)) return v;
      }
    }
    return '';
  }

  function isLikelyTimestampText(txt) {
    return /^(\\d+\\s*[smhdwy]|now|just now)$/i.test(txt);
  }

  function findTitleTargetInRow(row, expectedTitle) {
    var descendants = row.querySelectorAll ? row.querySelectorAll('span, div, p, a') : [];
    var expected = String(expectedTitle || '').replace(/\\s+/g, ' ').trim();
    if (expected) {
      var exact = null;
      for (var i = 0; i < descendants.length; i++) {
        var d = descendants[i];
        if (!visibleEl(d) || isIgnoredSidebarTarget(d)) continue;
        if (readOwnText(d) === expected) exact = d;
      }
      if (exact) return exact;
    }
    var fallback = null;
    for (var j = 0; j < descendants.length; j++) {
      var node = descendants[j];
      if (!visibleEl(node) || isIgnoredSidebarTarget(node)) continue;
      var txt = readOwnText(node);
      if (!txt || isLikelyTimestampText(txt)) continue;
      if (node.querySelector && node.querySelector('svg') && txt.length < 3) continue;
      fallback = node;
      if (!node.children || !node.children.length) return node;
    }
    return fallback || row;
  }

  function findDirectBadgeSibling(parent, titleEl) {
    if (!parent || !parent.children) return null;
    for (var i = 0; i < parent.children.length; i++) {
      if (parent.children[i] === titleEl) {
        var prev = i > 0 ? parent.children[i - 1] : null;
        if (prev && prev.getAttribute && prev.getAttribute('data-taskmd-sidebar-badge') === '1') return prev;
        return null;
      }
    }
    return null;
  }

  function mountSidebarBadge(titleEl, info, passId) {
    if (!titleEl || !info || !info.code) return;
    var parent = titleEl.parentElement;
    var useSibling = false;
    if (parent && parent !== document.body) {
      try {
        var pStyle = getComputedStyle(parent);
        var pDisp = pStyle && pStyle.display ? String(pStyle.display) : '';
        var pDir = pStyle && pStyle.flexDirection ? String(pStyle.flexDirection) : '';
        if ((pDisp === 'flex' || pDisp === 'inline-flex') && pDir !== 'column' && pDir !== 'column-reverse') {
          useSibling = true;
        }
      } catch (_) {}
    }
    var badge = useSibling
      ? findDirectBadgeSibling(parent, titleEl)
      : (titleEl.children && titleEl.children[0] && titleEl.children[0].getAttribute && titleEl.children[0].getAttribute('data-taskmd-sidebar-badge') === '1'
          ? titleEl.children[0]
          : null);
    var tooltip = info.taskTitle ? ('\u4EFB\u52A1\uFF1A[' + info.code + '] ' + info.taskTitle) : ('\u4EFB\u52A1\u4EE3\u53F7\uFF1A' + info.code);
    if (!badge) {
      badge = document.createElement('span');
      badge.className = 'taskmd-sb-code';
      badge.setAttribute('data-taskmd-sidebar-badge', '1');
      if (useSibling) {
        parent.insertBefore(badge, titleEl);
      } else {
        titleEl.insertBefore(badge, (titleEl.firstChild || (titleEl.children && titleEl.children[0]) || null));
      }
    }
    badge.setAttribute('data-taskmd-pass', String(passId));
    if (badge.getAttribute('data-taskmd-session-id') !== info.sessionId) {
      badge.setAttribute('data-taskmd-session-id', info.sessionId);
    }
    if (badge.textContent !== info.code) badge.textContent = info.code;
    if (badge.title !== tooltip) badge.title = tooltip;
  }

  function isElementInside(ancestor, descendant) {
    if (!ancestor || !descendant) return false;
    if (typeof ancestor.contains === 'function') return ancestor.contains(descendant);
    for (var cur = descendant; cur; cur = cur.parentElement) {
      if (cur === ancestor) return true;
    }
    return false;
  }

  function findRowContainer(el, root) {
    var best = el;
    for (var cur = el, hops = 0; cur && cur !== root && cur !== document.body && hops < 10; cur = cur.parentElement, hops++) {
      var tag = (cur.tagName || '').toUpperCase();
      var role = cur.getAttribute ? (cur.getAttribute('role') || '') : '';
      if (tag === 'A' || tag === 'BUTTON' || tag === 'LI' || role === 'listitem' || role === 'treeitem') {
        return cur;
      }
      var r = safeRect(cur);
      if (r && r.height > 0 && r.height <= 64) {
        best = cur;
      } else if (r && r.height > 64) {
        break;
      }
    }
    return best;
  }

  function hasTouchedOverlap(el, touchedTargets) {
    if (!el) return false;
    var conflict = false;
    touchedTargets.forEach(function (existing) {
      if (conflict) return;
      if (isElementInside(existing, el) || isElementInside(el, existing)) conflict = true;
    });
    return conflict;
  }

  function hasRowBandOverlap(el, claimedBands) {
    var r = safeRect(el);
    if (!r || (r.width === 0 && r.height === 0)) return false;
    var midY = r.top + r.height / 2;
    for (var i = 0; i < claimedBands.length; i++) {
      if (Math.abs(midY - claimedBands[i]) < 14) return true;
    }
    return false;
  }

  function claimTarget(target, root, claimedRows, touchedTargets, claimedBands) {
    if (!target || touchedTargets.has(target)) return false;
    var rowEl = findRowContainer(target, root);
    if (claimedRows.has(rowEl)) return false;
    if (hasTouchedOverlap(target, touchedTargets) || hasTouchedOverlap(rowEl, touchedTargets)) return false;
    if (hasRowBandOverlap(target, claimedBands)) return false;
    claimedRows.add(rowEl);
    touchedTargets.add(target);
    var r = safeRect(target);
    if (r && (r.width > 0 || r.height > 0)) {
      claimedBands.push(r.top + r.height / 2);
    }
    return true;
  }

  function syncSidebarBadges() {
    ensureStyles();
    sidebarPass += 1;
    var passId = sidebarPass;
    var bindingBySession = buildBindingCodeMap();
    if (bindingBySession.size > 0) {
      var root = findSidebarRoot();
      var inExplicitSidebar = root !== document.body;
      var matchedSessions = new Set();
      var claimedRows = new Set();
      var touchedTargets = new Set();
      var claimedBands = [];
      var sessionTitles = cachedState.sessionTitles || {};

      var idCandidates = root.querySelectorAll('a[href*="/c/"], [data-cascade-id], [data-conversation-id], [data-session-id], [role="listitem"], [role="treeitem"], li, button');
      for (var i = 0; i < idCandidates.length; i++) {
        var row = idCandidates[i];
        if (!visibleEl(row) || isIgnoredSidebarTarget(row) || !isSidebarGeometry(row, inExplicitSidebar)) continue;
        if (hasTouchedOverlap(row, touchedTargets)) continue;
        var sid = extractSessionIdFromEl(row, bindingBySession);
        if (!sid) continue;
        var info = bindingBySession.get(sid);
        if (!info) continue;
        var target = findTitleTargetInRow(row, sessionTitles[sid] || '');
        if (!claimTarget(target, root, claimedRows, touchedTargets, claimedBands)) continue;
        matchedSessions.add(sid);
        mountSidebarBadge(target, info, passId);
      }

      var titleToInfo = new Map();
      var prefixEntries = [];
      bindingBySession.forEach(function (entry, sessionId) {
        if (matchedSessions.has(sessionId)) return;
        var title = String(sessionTitles[sessionId] || '').replace(/\\s+/g, ' ').trim();
        if (!title) return;
        if (titleToInfo.has(title)) {
          var prev = titleToInfo.get(title);
          if (prev && prev.code !== entry.code) titleToInfo.set(title, null);
        } else {
          titleToInfo.set(title, entry);
        }
      });
      titleToInfo.forEach(function (entry, title) {
        if (entry) prefixEntries.push({ title: title, entry: entry });
      });

      if (titleToInfo.size > 0) {
        var textNodes = root.querySelectorAll('a, button, span, div, p, li');
        for (var j = textNodes.length - 1; j >= 0; j--) {
          var el = textNodes[j];
          if (touchedTargets.has(el) || !visibleEl(el) || isIgnoredSidebarTarget(el) || !isSidebarGeometry(el, inExplicitSidebar)) continue;
          if (hasTouchedOverlap(el, touchedTargets) || hasRowBandOverlap(el, claimedBands)) continue;
          var txt = readOwnText(el);
          if (!txt) continue;
          var matchedInfo = titleToInfo.get(txt);
          var attrTitle = el.getAttribute ? String(el.getAttribute('title') || '').replace(/\\s+/g, ' ').trim() : '';
          var matchedByAttr = false;
          if (matchedInfo === undefined && attrTitle && titleToInfo.has(attrTitle)) {
            matchedInfo = titleToInfo.get(attrTitle);
            matchedByAttr = true;
          }
          if (matchedInfo === undefined && txt.length >= 8 && /(?:\\.\\.\\.|\u2026)$/.test(txt)) {
            var prefix = txt.replace(/(?:\\.\\.\\.|\u2026)$/, '').trim();
            if (prefix.length >= 6) {
              var hits = prefixEntries.filter(function (item) { return item.title.indexOf(prefix) === 0; });
              if (hits.length === 1) matchedInfo = hits[0].entry;
            }
          }
          if (!matchedInfo) continue;
          var mountTarget = matchedByAttr ? findTitleTargetInRow(el, attrTitle) : el;
          if (!claimTarget(mountTarget, root, claimedRows, touchedTargets, claimedBands)) continue;
          mountSidebarBadge(mountTarget, matchedInfo, passId);
        }
      }
    }

    var allBadges = document.querySelectorAll('[data-taskmd-sidebar-badge="1"]');
    var keptBands = [];
    for (var b = 0; b < allBadges.length; b++) {
      var node = allBadges[b];
      if (node.getAttribute('data-taskmd-pass') !== String(passId)) {
        if (node.parentNode) node.parentNode.removeChild(node);
        continue;
      }
      var br = safeRect(node);
      if (br && (br.width > 0 || br.height > 0)) {
        var mid = br.top + br.height / 2;
        var dup = false;
        for (var kb = 0; kb < keptBands.length; kb++) {
          if (Math.abs(mid - keptBands[kb]) < 14) {
            dup = true;
            break;
          }
        }
        if (dup) {
          if (node.parentNode) node.parentNode.removeChild(node);
          continue;
        }
        keptBands.push(mid);
      }
    }
  }

  function updateAllPills() {
    document.querySelectorAll('[data-taskmd-composer-mount="1"]').forEach(updatePillElement);
  }

  function mountPills() {
    ensureStyles();
    var triggers = document.querySelectorAll(TRIGGER_SELECTOR);
    triggers.forEach(function (model) {
      if (!visibleEl(model) || (model.closest && model.closest('.taskmd-cp-menu'))) return;
      var card = model.closest('[data-testid="agent-input-box"], .surface-composer-card');
      var anchor = model;
      while (
        anchor.parentElement &&
        anchor.parentElement !== card &&
        anchor.parentElement !== document.body &&
        getComputedStyle(anchor.parentElement).display !== 'flex'
      ) {
        anchor = anchor.parentElement;
      }
      var parent = anchor.parentElement;
      if (!parent || parent === document.body) return;
      if (parent.querySelector('[data-taskmd-composer-mount="1"]')) return;

      var wrap = document.createElement('span');
      wrap.setAttribute('data-taskmd-composer-mount', '1');
      wrap.className = 'taskmd-cp-wrap';
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'taskmd-cp-btn';
      var icon = document.createElement('span');
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = '\u{1F4CC}';
      var label = document.createElement('span');
      label.className = 'taskmd-cp-label';
      btn.appendChild(icon);
      btn.appendChild(label);
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        if (openMenu) closeMenu();
        else {
          void refreshState();
          renderMenu(btn);
        }
      });
      wrap.appendChild(btn);
      parent.insertBefore(wrap, anchor.nextSibling);
      updatePillElement(wrap);
    });
  }

  var onDocClick = function () { closeMenu(); };
  document.addEventListener('click', onDocClick);

  var lastPath = location.pathname;
  var mountTimer = null;
  function scheduleMountPills(delay) {
    if (disposed || document.hidden || mountTimer !== null) return;
    mountTimer = setTimeout(function () {
      mountTimer = null;
      if (!disposed && !document.hidden) {
        mountPills();
        syncSidebarBadges();
        maybeAutoOpenSidePanel();
      }
    }, delay == null ? 300 : delay);
  }
  function tickRoute() {
    if (disposed || document.hidden) return;
    if (location.pathname !== lastPath) {
      lastPath = location.pathname;
      closeMenu();
      void maybeAutoBindDraft();
      updateAllPills();
      void refreshState();
    } else if (Date.now() - lastStateRefreshAt >= 15000) {
      void refreshState();
    }
    mountPills();
    syncSidebarBadges();
    maybeAutoOpenSidePanel();
  }
  function onVisibilityChange() {
    if (!disposed && !document.hidden) tickRoute();
  }

  function isOnlyTaskmdMutation(records) {
    if (!records || !records.length) return false;
    for (var i = 0; i < records.length; i++) {
      var rec = records[i];
      var added = rec.addedNodes || [];
      var removed = rec.removedNodes || [];
      if (!added.length && !removed.length) return false;
      for (var a = 0; a < added.length; a++) {
        if (!isTaskmdOwnedNode(added[a])) return false;
      }
      for (var r = 0; r < removed.length; r++) {
        if (!isTaskmdOwnedNode(removed[r])) return false;
      }
    }
    return true;
  }

  var observer = new MutationObserver(function (records) {
    if (isOnlyTaskmdMutation(records)) return;
    scheduleMountPills(250);
  });
  observer.observe(document.body, { childList: true, subtree: true });
  var timerId = setInterval(tickRoute, 3000);
  window.addEventListener('popstate', tickRoute);
  document.addEventListener('visibilitychange', onVisibilityChange);

  window.__taskmdCleanup = function () {
    disposed = true;
    closeMenu();
    observer.disconnect();
    clearInterval(timerId);
    stopSidePanelTimer();
    if (mountTimer !== null) {
      clearTimeout(mountTimer);
      mountTimer = null;
    }
    document.removeEventListener('click', onDocClick);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    window.removeEventListener('popstate', tickRoute);
    pendingCalls.forEach(function (entry) {
      clearTimeout(entry.timer);
      entry.reject(new Error('Taskmd script replaced'));
    });
    pendingCalls.clear();
    document.querySelectorAll('[data-taskmd-composer-mount="1"], [data-taskmd-sidebar-badge="1"]').forEach(function (n) {
      if (n.parentNode) n.parentNode.removeChild(n);
    });
    window.__taskmdComposerMounted = false;
  };

  mountPills();
  syncSidebarBadges();
  void maybeAutoBindDraft();
  void refreshState();
  void refreshPrefs();
  }
  if (document.body) {
    boot();
  } else if (window.__taskmdWaitingDom !== SCRIPT_VERSION) {
    window.__taskmdWaitingDom = SCRIPT_VERSION;
    document.addEventListener('DOMContentLoaded', function onReady() {
      document.removeEventListener('DOMContentLoaded', onReady);
      if (window.__taskmdWaitingDom === SCRIPT_VERSION) {
        window.__taskmdWaitingDom = '';
        boot();
      }
    });
  }
})();`;
  return body.replace("__TASKMD_SCRIPT_VERSION__", scriptDigest(body));
}
__name(buildComposerInjectionScript, "buildComposerInjectionScript");

// src/agy/prefs.ts
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname as dirname2, join as join3 } from "node:path";
var DEFAULT_AGY_PREFS = {
  autoOpenSidePanel: false
};
function normalizeAgyPrefs(raw, fallback = DEFAULT_AGY_PREFS) {
  if (!raw || typeof raw !== "object") return { ...fallback };
  const record = raw;
  return {
    autoOpenSidePanel: typeof record.autoOpenSidePanel === "boolean" ? record.autoOpenSidePanel : fallback.autoOpenSidePanel
  };
}
__name(normalizeAgyPrefs, "normalizeAgyPrefs");
function createAgyPrefsStore(dataDir) {
  const filePath = dataDir ? join3(dataDir, "agy-prefs.json") : void 0;
  let current = { ...DEFAULT_AGY_PREFS };
  if (filePath && existsSync(filePath)) {
    try {
      const text2 = readFileSync(filePath, "utf8");
      current = normalizeAgyPrefs(JSON.parse(text2));
    } catch {
      current = { ...DEFAULT_AGY_PREFS };
    }
  }
  return {
    get() {
      return { ...current };
    },
    async update(patch) {
      current = normalizeAgyPrefs(patch, current);
      if (filePath) {
        mkdirSync(dirname2(filePath), { recursive: true });
        writeFileSync(filePath, `${JSON.stringify(current, null, 2)}
`, "utf8");
      }
      return { ...current };
    }
  };
}
__name(createAgyPrefsStore, "createAgyPrefsStore");

// src/agy/cdp-composer.ts
function resolveDevToolsPortFile(env = process.env) {
  if (env.ANTIGRAVITY_CDP_PORT_FILE) return env.ANTIGRAVITY_CDP_PORT_FILE;
  const userDataDir = env.ANTIGRAVITY_USER_DATA_DIR || (process.platform === "darwin" ? join4(homedir(), "Library", "Application Support", "Antigravity") : process.platform === "win32" ? join4(env.APPDATA || join4(homedir(), "AppData", "Roaming"), "Antigravity") : join4(env.XDG_CONFIG_HOME || join4(homedir(), ".config"), "Antigravity"));
  return join4(userDataDir, "DevToolsActivePort");
}
__name(resolveDevToolsPortFile, "resolveDevToolsPortFile");
function readDevToolsPort(portFile = resolveDevToolsPortFile()) {
  try {
    if (!existsSync2(portFile)) return void 0;
    const firstLine = readFileSync2(portFile, "utf8").split(/\r?\n/)[0]?.trim();
    const port = Number(firstLine);
    return Number.isInteger(port) && port > 0 && port <= 65535 ? port : void 0;
  } catch {
    return void 0;
  }
}
__name(readDevToolsPort, "readDevToolsPort");
function isMainAntigravityPage(target) {
  if (target.type !== "page" || !target.webSocketDebuggerUrl || !target.url) return false;
  try {
    const url = new URL(target.url);
    if (url.protocol !== "https:" && url.protocol !== "http:") return false;
    if (!["127.0.0.1", "localhost", "[::1]"].includes(url.hostname)) return false;
    const title = target.title || "";
    return title.includes("Antigravity") || /^\/(?:c\/|$)/.test(url.pathname);
  } catch {
    return false;
  }
}
__name(isMainAntigravityPage, "isMainAntigravityPage");
function connectCdp(wsUrl) {
  return new Promise((resolve2, reject) => {
    const ws = new WebSocket(wsUrl);
    let seq = 0;
    const pending2 = /* @__PURE__ */ new Map();
    const eventListeners = /* @__PURE__ */ new Set();
    const closeListeners = /* @__PURE__ */ new Set();
    const timer = setTimeout(() => {
      ws.close();
      reject(new Error("CDP connect timeout"));
    }, 4e3);
    ws.addEventListener("error", () => {
      clearTimeout(timer);
      reject(new Error("CDP connect error"));
    });
    ws.addEventListener("close", () => {
      for (const entry of pending2.values()) {
        clearTimeout(entry.timer);
        entry.reject(new Error("CDP closed"));
      }
      pending2.clear();
      for (const listener of closeListeners) listener();
    });
    ws.addEventListener("message", (event) => {
      let msg;
      try {
        msg = JSON.parse(String(event.data));
      } catch {
        return;
      }
      if (typeof msg.id === "number") {
        const entry = pending2.get(msg.id);
        if (!entry) return;
        clearTimeout(entry.timer);
        pending2.delete(msg.id);
        if (msg.error) entry.reject(new Error(msg.error.message || "CDP error"));
        else entry.resolve(msg.result);
      } else {
        for (const listener of eventListeners) listener(msg);
      }
    });
    ws.addEventListener("open", () => {
      clearTimeout(timer);
      resolve2({
        send(method, params = {}) {
          if (ws.readyState !== WebSocket.OPEN) return Promise.reject(new Error("CDP not open"));
          return new Promise((res, rej) => {
            const id = ++seq;
            const callTimer = setTimeout(() => {
              pending2.delete(id);
              rej(new Error(`${method} timeout`));
            }, 6e3);
            pending2.set(id, { resolve: res, reject: rej, timer: callTimer });
            ws.send(JSON.stringify({ id, method, params }));
          });
        },
        onEvent: /* @__PURE__ */ __name((listener) => eventListeners.add(listener), "onEvent"),
        onClose: /* @__PURE__ */ __name((listener) => closeListeners.add(listener), "onClose"),
        close: /* @__PURE__ */ __name(() => ws.close(), "close")
      });
    });
  });
}
__name(connectCdp, "connectCdp");
async function handleBridgeRequest(files, action, payload, onMutated, insertText, ls, getPrefs) {
  if (action === "getPrefs") {
    return getPrefs ? getPrefs() : { ...DEFAULT_AGY_PREFS };
  }
  if (action === "getState") {
    const [state, bindings] = await Promise.all([files.state(), files.bindings()]);
    const byId = new Map(state.tasks.map((item) => [item.task.id, item]));
    const resolvedCodes = resolveTaskCodes(state.tasks.map((item) => item.task));
    const taskCodes = {};
    const taskTitles = {};
    for (const record of state.tasks) {
      const code2 = resolvedCodes.get(record.task.id);
      if (code2) taskCodes[record.task.id] = code2;
      taskTitles[record.task.id] = record.task.title;
    }
    const sessionTitles = {};
    if (ls && bindings.length > 0) {
      const boundIds = new Set(bindings.map((item) => item.sessionId));
      const statuses = await ls.listConversations({ includeArchived: true, pageSize: 100 }).catch(() => []);
      for (const status of statuses) {
        if (boundIds.has(status.sessionId) && status.title) {
          sessionTitles[status.sessionId] = status.title;
        }
      }
      const missing = [...boundIds].filter((id) => !sessionTitles[id]);
      if (missing.length > 0) {
        const resolved = await Promise.all(
          missing.map(async (id) => ({ id, status: await ls.getConversation(id).catch(() => void 0) }))
        );
        for (const { id, status } of resolved) {
          if (status?.title) sessionTitles[id] = status.title;
        }
      }
    }
    return {
      tasks: outlineRows(state.tasks).map((row) => ({
        id: row.task.id,
        title: row.task.title,
        code: row.code,
        depth: row.depth,
        path: byId.get(row.task.id)?.path ?? ""
      })),
      taskCodes,
      taskTitles,
      bindings: bindings.map((item) => ({ taskId: item.taskId, sessionId: item.sessionId })),
      sessionTitles
    };
  }
  if (action === "getPrompt") {
    const taskId = typeof payload.taskId === "string" ? payload.taskId.trim() : "";
    if (!taskId) throw new Error("taskId is required");
    const record = await files.read(taskId);
    return {
      taskId: record.task.id,
      prompt: initialPrompt(record),
      marker: record.path
    };
  }
  if (action === "insertText") {
    const text2 = typeof payload.text === "string" ? payload.text : "";
    if (!text2) return { inserted: false };
    if (!insertText) throw new Error("insertText unavailable");
    await insertText(text2);
    return { inserted: true };
  }
  if (action === "create") {
    const title = typeof payload.title === "string" ? payload.title.trim() : "";
    const code2 = typeof payload.code === "string" ? payload.code.trim() : "";
    const sessionId = typeof payload.sessionId === "string" ? payload.sessionId.trim() : "";
    if (!title) throw new Error("title is required");
    const record = await files.create({ title, ...code2 ? { code: code2 } : {} });
    if (sessionId) {
      await files.bind(record.task.id, sessionId);
    }
    onMutated?.();
    return {
      task: { id: record.task.id, title: record.task.title, code: record.task.code, path: record.path }
    };
  }
  if (action === "autoBind") {
    const taskId = typeof payload.taskId === "string" ? payload.taskId.trim() : "";
    const sessionId = typeof payload.sessionId === "string" ? payload.sessionId.trim() : "";
    const armedAt = typeof payload.armedAt === "number" && Number.isFinite(payload.armedAt) ? payload.armedAt : void 0;
    if (!taskId || !sessionId) throw new Error("taskId and sessionId are required");
    const existing = await files.taskForSession(sessionId);
    if (existing) {
      return { bound: existing === taskId, skipped: existing !== taskId ? "already_bound" : void 0 };
    }
    if (ls && armedAt !== void 0) {
      const conv = await ls.getConversation(sessionId).catch(() => void 0);
      if (conv?.createdAt !== void 0 && conv.createdAt < armedAt - 1e4) {
        return { bound: false, skipped: "existing_session" };
      }
    }
    await files.bind(taskId, sessionId);
    onMutated?.();
    return { bound: true };
  }
  if (action === "bind") {
    const taskId = typeof payload.taskId === "string" ? payload.taskId.trim() : "";
    const sessionId = typeof payload.sessionId === "string" ? payload.sessionId.trim() : "";
    if (!taskId || !sessionId) throw new Error("taskId and sessionId are required");
    await files.bind(taskId, sessionId);
    onMutated?.();
    return { bound: true };
  }
  if (action === "unbind") {
    const taskId = typeof payload.taskId === "string" ? payload.taskId.trim() : "";
    const sessionId = typeof payload.sessionId === "string" ? payload.sessionId.trim() : "";
    if (!taskId || !sessionId) throw new Error("taskId and sessionId are required");
    await files.unbind(taskId, sessionId);
    onMutated?.();
    return { unbound: true };
  }
  throw new Error(`Unknown bridge action: ${action}`);
}
__name(handleBridgeRequest, "handleBridgeRequest");
function startCdpComposerBridge(options) {
  const { files, ls, onMutated, portFile, getPrefs, registerPrefsNotifier } = options;
  const connected = /* @__PURE__ */ new Map();
  let stopped = false;
  let scanning = false;
  const script = buildComposerInjectionScript();
  const attachTarget = /* @__PURE__ */ __name(async (target) => {
    if (!target.webSocketDebuggerUrl || connected.has(target.id)) return;
    let client;
    try {
      client = await connectCdp(target.webSocketDebuggerUrl);
    } catch {
      return;
    }
    if (stopped) {
      client.close();
      return;
    }
    connected.set(target.id, client);
    client.onClose(() => {
      connected.delete(target.id);
      if (!stopped) setTimeout(() => {
        void scan();
      }, 1e3);
    });
    client.onEvent((msg) => {
      if (msg.method === "Page.frameNavigated" && !msg.params?.frame?.parentId || msg.method === "Page.domContentEventFired" || msg.method === "Page.loadEventFired") {
        void client.send("Runtime.evaluate", { expression: script }).catch(() => {
        });
        return;
      }
      if (msg.method !== "Runtime.bindingCalled" || msg.params?.name !== "__taskmdBridge") return;
      const raw = typeof msg.params.payload === "string" ? msg.params.payload : "";
      let parsed;
      try {
        parsed = JSON.parse(raw);
      } catch {
        return;
      }
      if (typeof parsed.id !== "number" || typeof parsed.action !== "string") return;
      void handleBridgeRequest(
        files,
        parsed.action,
        parsed.payload ?? {},
        onMutated,
        async (text2) => {
          await client.send("Input.insertText", { text: text2 });
        },
        ls,
        getPrefs
      ).then((result) => client.send("Runtime.evaluate", {
        expression: `window.__taskmdResolve?.(${parsed.id}, true, ${JSON.stringify(result)})`
      })).catch((error) => client.send("Runtime.evaluate", {
        expression: `window.__taskmdResolve?.(${parsed.id}, false, ${JSON.stringify({ error: error instanceof Error ? error.message : String(error) })})`
      })).catch(() => {
      });
    });
    try {
      await client.send("Page.enable");
      await client.send("Runtime.enable");
      await client.send("Runtime.addBinding", { name: "__taskmdBridge" });
      await client.send("Page.addScriptToEvaluateOnNewDocument", { source: script });
      await client.send("Runtime.evaluate", { expression: script });
    } catch {
      client.close();
      connected.delete(target.id);
    }
  }, "attachTarget");
  const scan = /* @__PURE__ */ __name(async () => {
    if (stopped || scanning) return;
    scanning = true;
    try {
      const port = readDevToolsPort(portFile);
      if (!port) return;
      const res = await fetch(`http://127.0.0.1:${port}/json/list`);
      if (!res.ok) return;
      const targets = await res.json();
      for (const target of targets) {
        if (isMainAntigravityPage(target) && !connected.has(target.id)) {
          await attachTarget(target);
        }
      }
    } catch {
    } finally {
      scanning = false;
    }
  }, "scan");
  const unsubscribe = files.subscribe(() => {
    for (const client of connected.values()) {
      void client.send("Runtime.evaluate", { expression: "window.__taskmdNotify?.()" }).catch(() => {
      });
    }
  });
  registerPrefsNotifier?.((prefs) => {
    const expr = `window.__taskmdSetPrefs?.(${JSON.stringify(prefs)})`;
    for (const client of connected.values()) {
      void client.send("Runtime.evaluate", { expression: expr }).catch(() => {
      });
    }
  });
  void scan();
  const timer = setInterval(() => {
    void scan();
  }, 15e3);
  return () => {
    stopped = true;
    clearInterval(timer);
    unsubscribe();
    for (const client of connected.values()) {
      void client.send("Runtime.evaluate", { expression: "window.__taskmdCleanup?.()" }).catch(() => {
      });
      client.close();
    }
    connected.clear();
  };
}
__name(startCdpComposerBridge, "startCdpComposerBridge");

// src/agy/ls.ts
function mapConversationToStatus(conv) {
  const id = typeof conv.id === "string" ? conv.id.trim() : "";
  if (!id) return void 0;
  const runState = conv.state?.runState ?? "";
  const running = runState === "RUN_STATE_RUNNING" || runState === "RUN_STATE_CANCELLING";
  const title = conv.annotations?.title?.trim() || conv.state?.summary?.trim() || void 0;
  const createdAtRaw = conv.metadata?.createTime;
  const createdAt = createdAtRaw ? Date.parse(createdAtRaw) : NaN;
  const updatedAtRaw = conv.state?.updateTime || createdAtRaw;
  const updatedAt = updatedAtRaw ? Date.parse(updatedAtRaw) : NaN;
  return {
    sessionId: id,
    running,
    archived: Boolean(conv.annotations?.archived),
    child: Boolean(conv.metadata?.parentConversationId),
    ...title ? { title } : {},
    ...Number.isFinite(createdAt) ? { createdAt } : {},
    ...Number.isFinite(updatedAt) ? { updatedAt } : {}
  };
}
__name(mapConversationToStatus, "mapConversationToStatus");
function createConversationServiceClient(options) {
  const lsAddress = options?.lsAddress ?? process.env.ANTIGRAVITY_LS_ADDRESS ?? "";
  const csrfToken = options?.csrfToken ?? process.env.ANTIGRAVITY_CSRF_TOKEN ?? "";
  const fetchImpl = options?.fetchImpl ?? fetch;
  async function call(method, body) {
    if (!lsAddress || !csrfToken) {
      throw new Error("Missing ANTIGRAVITY_LS_ADDRESS or ANTIGRAVITY_CSRF_TOKEN.");
    }
    const base = lsAddress.startsWith("http://") || lsAddress.startsWith("https://") ? lsAddress : `http://${lsAddress}`;
    const response = await fetchImpl(`${base}/product.v1.ConversationService/${method}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Connect-Protocol-Version": "1",
        "x-antigravity-csrf-token": csrfToken
      },
      body: JSON.stringify(body)
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      throw new Error(`ConversationService/${method} failed (${response.status}): ${detail || response.statusText}`);
    }
    return response.json();
  }
  __name(call, "call");
  return {
    async listConversations(opts = {}) {
      const pageSize = opts.pageSize ?? 100;
      const includeArchived = opts.includeArchived ?? true;
      const maxPages = Math.max(1, opts.maxPages ?? 5);
      const statuses = [];
      const seen = /* @__PURE__ */ new Set();
      let pageToken;
      for (let page = 0; page < maxPages; page++) {
        const body = { pageSize, includeArchived };
        if (opts.projectId) body.projectId = opts.projectId;
        if (pageToken) body.pageToken = pageToken;
        const result = await call("ListConversations", body);
        for (const conv of result.conversations ?? []) {
          const mapped = mapConversationToStatus(conv);
          if (mapped && !seen.has(mapped.sessionId)) {
            seen.add(mapped.sessionId);
            statuses.push(mapped);
          }
        }
        const next = typeof result.nextPageToken === "string" ? result.nextPageToken.trim() : "";
        if (!next || next === pageToken) break;
        pageToken = next;
      }
      return statuses;
    },
    async getConversation(conversationId) {
      const result = await call("GetConversation", { conversationId });
      const conv = "conversation" in result && result.conversation ? result.conversation : result;
      return mapConversationToStatus(conv);
    }
  };
}
__name(createConversationServiceClient, "createConversationServiceClient");

// src/agy/sidecar.ts
function errorPayload(error) {
  if (error instanceof TaskError) {
    const status = error.code === "version_conflict" ? 409 : error.code === "not_found" ? 404 : 400;
    return {
      status,
      contentType: "application/json",
      body: JSON.stringify({ error: error.message, code: error.code, details: error.details })
    };
  }
  const message = error instanceof Error ? error.message : String(error);
  return {
    status: 500,
    contentType: "application/json",
    body: JSON.stringify({ error: message })
  };
}
__name(errorPayload, "errorPayload");
function asString(value, field) {
  if (typeof value !== "string" || !value.trim()) {
    throw new TaskError("invalid_request", `${field} is required.`);
  }
  return value.trim();
}
__name(asString, "asString");
function renderIndexHtml() {
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Taskmd</title>
  <style>
    html, body, #root {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
      overflow: hidden;
    }
  </style>
</head>
<body>
  <div id="root"><p style="padding:12px;font:13px/1.5 sans-serif;opacity:0.7">Loading Taskmd\u2026</p></div>
  <script>
    window.addEventListener('error', function (event) {
      var root = document.getElementById('root');
      if (root && !root.dataset.mounted) {
        root.innerHTML = '<pre style="padding:12px;color:#d0453b;white-space:pre-wrap;font:12px/1.5 monospace">' +
          String(event.message || event.error || 'Unknown error') + '</pre>';
      }
    });
  </script>
  <script src="/preload.js"></script>
  <script src="/app.js"></script>
</body>
</html>`;
}
__name(renderIndexHtml, "renderIndexHtml");
function registerTaskmdSidecar(app, options) {
  const { files, ls } = options;
  const prefs = options.prefs ?? createAgyPrefsStore();
  let revision = 1;
  const bumpRevision = /* @__PURE__ */ __name(() => {
    revision += 1;
  }, "bumpRevision");
  const unsubscribe = files.subscribe(bumpRevision);
  const missedLookups = /* @__PURE__ */ new Map();
  const wrap = /* @__PURE__ */ __name((handler) => async (data) => {
    try {
      return await handler(data);
    } catch (error) {
      return errorPayload(error);
    }
  }, "wrap");
  app.page("/", () => renderIndexHtml());
  app.page("/app.js", () => {
    if (!options.readAsset) {
      return 'console.error("taskmd: app.js not configured");';
    }
    const asset = options.readAsset("web/client.js");
    return typeof asset === "string" ? asset : Buffer.from(asset).toString("utf8");
  });
  app.api("/api/revision", async () => ({ revision: String(revision) }), "GET");
  app.api("/api/state", wrap(async () => files.state()), "GET");
  app.api("/api/agy/prefs", async () => prefs.get(), "GET");
  app.api("/api/agy/prefs", wrap(async (data) => {
    const next = await prefs.update(data);
    options.onPrefsChanged?.(next);
    return next;
  }));
  app.api("/api/configure", wrap(async (data) => {
    const settings = {
      homeDirectory: typeof data.homeDirectory === "string" ? data.homeDirectory : "",
      homeWorkspaceId: typeof data.homeWorkspaceId === "string" ? data.homeWorkspaceId : null,
      tasksDirectory: typeof data.tasksDirectory === "string" && data.tasksDirectory.trim() ? data.tasksDirectory.trim() : "tasks"
    };
    const next = await files.configure(settings);
    bumpRevision();
    return next;
  }));
  app.api("/api/tasks/read", wrap(async (data) => files.read(asString(data.id, "id"))));
  app.api("/api/tasks/create", wrap(async (data) => {
    const input = {
      title: asString(data.title, "title"),
      ...typeof data.body === "string" ? { body: data.body } : {},
      ...typeof data.parent === "string" && data.parent ? { parent: data.parent } : {},
      ...typeof data.summary === "string" ? { summary: data.summary } : {},
      ...typeof data.code === "string" && data.code.trim() ? { code: data.code.trim() } : {}
    };
    const record = await files.create(input);
    if (typeof data.sessionId === "string" && data.sessionId.trim()) {
      await files.bind(record.task.id, data.sessionId.trim());
    }
    bumpRevision();
    return record;
  }));
  app.api("/api/tasks/update", wrap(async (data) => {
    const id = asString(data.id, "id");
    const expectedVersion = asString(data.expectedVersion, "expectedVersion");
    const changes = data.changes && typeof data.changes === "object" ? data.changes : {};
    const record = await files.update(id, changes, expectedVersion);
    bumpRevision();
    return record;
  }));
  app.api("/api/tasks/delete", wrap(async (data) => {
    const id = asString(data.id, "id");
    const expectedVersion = asString(data.expectedVersion, "expectedVersion");
    const deleted = await files.remove(id, expectedVersion);
    bumpRevision();
    return { deleted };
  }));
  app.api("/api/tasks/attachment", wrap(async (data) => {
    const id = asString(data.id, "id");
    const href = asString(data.href, "href");
    return files.attachment(id, href);
  }));
  app.api("/api/bindings", wrap(async (data) => ({
    bindings: await files.bindings(typeof data.taskId === "string" && data.taskId ? data.taskId : void 0)
  })));
  app.api("/api/bind", wrap(async (data) => {
    const taskId = asString(data.taskId, "taskId");
    const sessionId = asString(data.sessionId, "sessionId");
    await files.bind(taskId, sessionId);
    bumpRevision();
    return { bound: true };
  }));
  app.api("/api/unbind", wrap(async (data) => {
    const taskId = asString(data.taskId, "taskId");
    const sessionId = asString(data.sessionId, "sessionId");
    await files.unbind(taskId, sessionId);
    bumpRevision();
    return { unbound: true };
  }));
  app.api("/api/touch", wrap(async (data) => {
    const sessionId = asString(data.sessionId, "sessionId");
    const touched = await files.touch(sessionId);
    if (touched) bumpRevision();
    return { touched };
  }));
  app.api("/api/sessions/statuses", wrap(async () => {
    const statuses = [...await ls.listConversations({ includeArchived: true, pageSize: 100 })];
    const seen = new Set(statuses.map((item) => item.sessionId));
    const bindings = await files.bindings().catch(() => []);
    const now = Date.now();
    const missingIds = [...new Set(bindings.map((item) => item.sessionId))].filter((id) => !seen.has(id) && now - (missedLookups.get(id) ?? 0) >= 3e4);
    if (missingIds.length) {
      const resolved = await Promise.all(
        missingIds.map(async (id) => ({ id, status: await ls.getConversation(id).catch(() => void 0) }))
      );
      for (const { id, status } of resolved) {
        if (status) {
          missedLookups.delete(id);
          statuses.push(status);
        } else {
          missedLookups.set(id, now);
        }
      }
    }
    return { statuses };
  }), "GET");
  return {
    bumpRevision,
    dispose: unsubscribe
  };
}
__name(registerTaskmdSidecar, "registerTaskmdSidecar");
async function loadSidecarSdk() {
  const candidates = [
    process.env.ANTIGRAVITY_APP_DATA_DIR && join5(process.env.ANTIGRAVITY_APP_DATA_DIR, "lib", "node_modules", "sidecar_sdk", "index.mjs"),
    join5(homedir2(), ".gemini", "antigravity", "lib", "node_modules", "sidecar_sdk", "index.mjs")
  ].filter((item) => Boolean(item));
  for (const candidate of candidates) {
    if (existsSync3(candidate)) {
      return import(pathToFileURL(candidate).href);
    }
  }
  const moduleName = "sidecar_sdk";
  return import(moduleName);
}
__name(loadSidecarSdk, "loadSidecarSdk");
async function startTaskmdSidecar() {
  const { SidecarApp } = await loadSidecarSdk();
  const app = new SidecarApp();
  const dataDir = process.env.ANTIGRAVITY_SIDECAR_DATA_DIR || join5(homedir2(), ".gemini", "antigravity", "plugin_data", "taskmd");
  const files = new TaskFiles({ localDirectory: dataDir, pollIntervalMs: 1e4 });
  await files.init();
  const prefs = createAgyPrefsStore(dataDir);
  let notifyPrefs;
  const ls = createConversationServiceClient();
  const sidecarDir = dirname3(fileURLToPath(import.meta.url));
  const registration = registerTaskmdSidecar(app, {
    files,
    ls,
    projectId: process.env.ANTIGRAVITY_PROJECT_ID || void 0,
    readAsset: /* @__PURE__ */ __name((rel) => readFileSync3(join5(sidecarDir, rel)), "readAsset"),
    prefs,
    onPrefsChanged: /* @__PURE__ */ __name((next) => notifyPrefs?.(next), "onPrefsChanged")
  });
  await app.run();
  const stopCdp = startCdpComposerBridge({
    files,
    ls,
    onMutated: /* @__PURE__ */ __name(() => registration.bumpRevision(), "onMutated"),
    getPrefs: /* @__PURE__ */ __name(() => prefs.get(), "getPrefs"),
    registerPrefsNotifier: /* @__PURE__ */ __name((notifier) => {
      notifyPrefs = notifier;
    }, "registerPrefsNotifier")
  });
  const shutdown = /* @__PURE__ */ __name(async () => {
    stopCdp();
    registration.dispose();
    files.close();
    await app.close();
    process.exit(0);
  }, "shutdown");
  process.on("SIGINT", () => {
    void shutdown();
  });
  process.on("SIGTERM", () => {
    void shutdown();
  });
}
__name(startTaskmdSidecar, "startTaskmdSidecar");
function isMainModule() {
  if (!process.argv[1]) return false;
  try {
    return realpathSync(fileURLToPath(import.meta.url)) === realpathSync(process.argv[1]);
  } catch {
    return fileURLToPath(import.meta.url) === process.argv[1];
  }
}
__name(isMainModule, "isMainModule");
if (isMainModule()) {
  startTaskmdSidecar().catch((error) => {
    console.error("[taskmd-sidecar] failed to start:", error);
    process.exit(1);
  });
}
export {
  registerTaskmdSidecar,
  startTaskmdSidecar
};
/*! Bundled license information:

react/cjs/react.production.min.js:
  (**
   * @license React
   * react.production.min.js
   *
   * Copyright (c) Facebook, Inc. and its affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

react/cjs/react.development.js:
  (**
   * @license React
   * react.development.js
   *
   * Copyright (c) Facebook, Inc. and its affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)
*/
//# sourceMappingURL=main.mjs.map
