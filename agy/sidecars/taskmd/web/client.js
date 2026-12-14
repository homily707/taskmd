"use strict";
(() => {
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

  // node_modules/.pnpm/react@18.3.1/node_modules/react/index.js
  var require_react = __commonJS({
    "node_modules/.pnpm/react@18.3.1/node_modules/react/index.js"(exports, module) {
      "use strict";
      if (true) {
        module.exports = require_react_production_min();
      } else {
        module.exports = null;
      }
    }
  });

  // node_modules/.pnpm/scheduler@0.23.2/node_modules/scheduler/cjs/scheduler.production.min.js
  var require_scheduler_production_min = __commonJS({
    "node_modules/.pnpm/scheduler@0.23.2/node_modules/scheduler/cjs/scheduler.production.min.js"(exports) {
      "use strict";
      function f(a, b) {
        var c = a.length;
        a.push(b);
        a: for (; 0 < c; ) {
          var d = c - 1 >>> 1, e = a[d];
          if (0 < g(e, b)) a[d] = b, a[c] = e, c = d;
          else break a;
        }
      }
      __name(f, "f");
      function h(a) {
        return 0 === a.length ? null : a[0];
      }
      __name(h, "h");
      function k(a) {
        if (0 === a.length) return null;
        var b = a[0], c = a.pop();
        if (c !== b) {
          a[0] = c;
          a: for (var d = 0, e = a.length, w = e >>> 1; d < w; ) {
            var m = 2 * (d + 1) - 1, C = a[m], n = m + 1, x = a[n];
            if (0 > g(C, c)) n < e && 0 > g(x, C) ? (a[d] = x, a[n] = c, d = n) : (a[d] = C, a[m] = c, d = m);
            else if (n < e && 0 > g(x, c)) a[d] = x, a[n] = c, d = n;
            else break a;
          }
        }
        return b;
      }
      __name(k, "k");
      function g(a, b) {
        var c = a.sortIndex - b.sortIndex;
        return 0 !== c ? c : a.id - b.id;
      }
      __name(g, "g");
      if ("object" === typeof performance && "function" === typeof performance.now) {
        l = performance;
        exports.unstable_now = function() {
          return l.now();
        };
      } else {
        p = Date, q = p.now();
        exports.unstable_now = function() {
          return p.now() - q;
        };
      }
      var l;
      var p;
      var q;
      var r = [];
      var t = [];
      var u = 1;
      var v = null;
      var y = 3;
      var z = false;
      var A = false;
      var B = false;
      var D = "function" === typeof setTimeout ? setTimeout : null;
      var E = "function" === typeof clearTimeout ? clearTimeout : null;
      var F = "undefined" !== typeof setImmediate ? setImmediate : null;
      "undefined" !== typeof navigator && void 0 !== navigator.scheduling && void 0 !== navigator.scheduling.isInputPending && navigator.scheduling.isInputPending.bind(navigator.scheduling);
      function G(a) {
        for (var b = h(t); null !== b; ) {
          if (null === b.callback) k(t);
          else if (b.startTime <= a) k(t), b.sortIndex = b.expirationTime, f(r, b);
          else break;
          b = h(t);
        }
      }
      __name(G, "G");
      function H(a) {
        B = false;
        G(a);
        if (!A) if (null !== h(r)) A = true, I(J);
        else {
          var b = h(t);
          null !== b && K(H, b.startTime - a);
        }
      }
      __name(H, "H");
      function J(a, b) {
        A = false;
        B && (B = false, E(L), L = -1);
        z = true;
        var c = y;
        try {
          G(b);
          for (v = h(r); null !== v && (!(v.expirationTime > b) || a && !M()); ) {
            var d = v.callback;
            if ("function" === typeof d) {
              v.callback = null;
              y = v.priorityLevel;
              var e = d(v.expirationTime <= b);
              b = exports.unstable_now();
              "function" === typeof e ? v.callback = e : v === h(r) && k(r);
              G(b);
            } else k(r);
            v = h(r);
          }
          if (null !== v) var w = true;
          else {
            var m = h(t);
            null !== m && K(H, m.startTime - b);
            w = false;
          }
          return w;
        } finally {
          v = null, y = c, z = false;
        }
      }
      __name(J, "J");
      var N = false;
      var O = null;
      var L = -1;
      var P = 5;
      var Q = -1;
      function M() {
        return exports.unstable_now() - Q < P ? false : true;
      }
      __name(M, "M");
      function R() {
        if (null !== O) {
          var a = exports.unstable_now();
          Q = a;
          var b = true;
          try {
            b = O(true, a);
          } finally {
            b ? S() : (N = false, O = null);
          }
        } else N = false;
      }
      __name(R, "R");
      var S;
      if ("function" === typeof F) S = /* @__PURE__ */ __name(function() {
        F(R);
      }, "S");
      else if ("undefined" !== typeof MessageChannel) {
        T = new MessageChannel(), U = T.port2;
        T.port1.onmessage = R;
        S = /* @__PURE__ */ __name(function() {
          U.postMessage(null);
        }, "S");
      } else S = /* @__PURE__ */ __name(function() {
        D(R, 0);
      }, "S");
      var T;
      var U;
      function I(a) {
        O = a;
        N || (N = true, S());
      }
      __name(I, "I");
      function K(a, b) {
        L = D(function() {
          a(exports.unstable_now());
        }, b);
      }
      __name(K, "K");
      exports.unstable_IdlePriority = 5;
      exports.unstable_ImmediatePriority = 1;
      exports.unstable_LowPriority = 4;
      exports.unstable_NormalPriority = 3;
      exports.unstable_Profiling = null;
      exports.unstable_UserBlockingPriority = 2;
      exports.unstable_cancelCallback = function(a) {
        a.callback = null;
      };
      exports.unstable_continueExecution = function() {
        A || z || (A = true, I(J));
      };
      exports.unstable_forceFrameRate = function(a) {
        0 > a || 125 < a ? console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported") : P = 0 < a ? Math.floor(1e3 / a) : 5;
      };
      exports.unstable_getCurrentPriorityLevel = function() {
        return y;
      };
      exports.unstable_getFirstCallbackNode = function() {
        return h(r);
      };
      exports.unstable_next = function(a) {
        switch (y) {
          case 1:
          case 2:
          case 3:
            var b = 3;
            break;
          default:
            b = y;
        }
        var c = y;
        y = b;
        try {
          return a();
        } finally {
          y = c;
        }
      };
      exports.unstable_pauseExecution = function() {
      };
      exports.unstable_requestPaint = function() {
      };
      exports.unstable_runWithPriority = function(a, b) {
        switch (a) {
          case 1:
          case 2:
          case 3:
          case 4:
          case 5:
            break;
          default:
            a = 3;
        }
        var c = y;
        y = a;
        try {
          return b();
        } finally {
          y = c;
        }
      };
      exports.unstable_scheduleCallback = function(a, b, c) {
        var d = exports.unstable_now();
        "object" === typeof c && null !== c ? (c = c.delay, c = "number" === typeof c && 0 < c ? d + c : d) : c = d;
        switch (a) {
          case 1:
            var e = -1;
            break;
          case 2:
            e = 250;
            break;
          case 5:
            e = 1073741823;
            break;
          case 4:
            e = 1e4;
            break;
          default:
            e = 5e3;
        }
        e = c + e;
        a = { id: u++, callback: b, priorityLevel: a, startTime: c, expirationTime: e, sortIndex: -1 };
        c > d ? (a.sortIndex = c, f(t, a), null === h(r) && a === h(t) && (B ? (E(L), L = -1) : B = true, K(H, c - d))) : (a.sortIndex = e, f(r, a), A || z || (A = true, I(J)));
        return a;
      };
      exports.unstable_shouldYield = M;
      exports.unstable_wrapCallback = function(a) {
        var b = y;
        return function() {
          var c = y;
          y = b;
          try {
            return a.apply(this, arguments);
          } finally {
            y = c;
          }
        };
      };
    }
  });

  // node_modules/.pnpm/scheduler@0.23.2/node_modules/scheduler/index.js
  var require_scheduler = __commonJS({
    "node_modules/.pnpm/scheduler@0.23.2/node_modules/scheduler/index.js"(exports, module) {
      "use strict";
      if (true) {
        module.exports = require_scheduler_production_min();
      } else {
        module.exports = null;
      }
    }
  });

  // node_modules/.pnpm/react-dom@18.3.1_react@18.3.1/node_modules/react-dom/cjs/react-dom.production.min.js
  var require_react_dom_production_min = __commonJS({
    "node_modules/.pnpm/react-dom@18.3.1_react@18.3.1/node_modules/react-dom/cjs/react-dom.production.min.js"(exports) {
      "use strict";
      var aa = require_react();
      var ca = require_scheduler();
      function p(a) {
        for (var b = "https://reactjs.org/docs/error-decoder.html?invariant=" + a, c = 1; c < arguments.length; c++) b += "&args[]=" + encodeURIComponent(arguments[c]);
        return "Minified React error #" + a + "; visit " + b + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
      }
      __name(p, "p");
      var da = /* @__PURE__ */ new Set();
      var ea = {};
      function fa(a, b) {
        ha(a, b);
        ha(a + "Capture", b);
      }
      __name(fa, "fa");
      function ha(a, b) {
        ea[a] = b;
        for (a = 0; a < b.length; a++) da.add(b[a]);
      }
      __name(ha, "ha");
      var ia = !("undefined" === typeof window || "undefined" === typeof window.document || "undefined" === typeof window.document.createElement);
      var ja = Object.prototype.hasOwnProperty;
      var ka = /^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/;
      var la = {};
      var ma = {};
      function oa(a) {
        if (ja.call(ma, a)) return true;
        if (ja.call(la, a)) return false;
        if (ka.test(a)) return ma[a] = true;
        la[a] = true;
        return false;
      }
      __name(oa, "oa");
      function pa(a, b, c, d) {
        if (null !== c && 0 === c.type) return false;
        switch (typeof b) {
          case "function":
          case "symbol":
            return true;
          case "boolean":
            if (d) return false;
            if (null !== c) return !c.acceptsBooleans;
            a = a.toLowerCase().slice(0, 5);
            return "data-" !== a && "aria-" !== a;
          default:
            return false;
        }
      }
      __name(pa, "pa");
      function qa(a, b, c, d) {
        if (null === b || "undefined" === typeof b || pa(a, b, c, d)) return true;
        if (d) return false;
        if (null !== c) switch (c.type) {
          case 3:
            return !b;
          case 4:
            return false === b;
          case 5:
            return isNaN(b);
          case 6:
            return isNaN(b) || 1 > b;
        }
        return false;
      }
      __name(qa, "qa");
      function v(a, b, c, d, e, f, g) {
        this.acceptsBooleans = 2 === b || 3 === b || 4 === b;
        this.attributeName = d;
        this.attributeNamespace = e;
        this.mustUseProperty = c;
        this.propertyName = a;
        this.type = b;
        this.sanitizeURL = f;
        this.removeEmptyString = g;
      }
      __name(v, "v");
      var z = {};
      "children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style".split(" ").forEach(function(a) {
        z[a] = new v(a, 0, false, a, null, false, false);
      });
      [["acceptCharset", "accept-charset"], ["className", "class"], ["htmlFor", "for"], ["httpEquiv", "http-equiv"]].forEach(function(a) {
        var b = a[0];
        z[b] = new v(b, 1, false, a[1], null, false, false);
      });
      ["contentEditable", "draggable", "spellCheck", "value"].forEach(function(a) {
        z[a] = new v(a, 2, false, a.toLowerCase(), null, false, false);
      });
      ["autoReverse", "externalResourcesRequired", "focusable", "preserveAlpha"].forEach(function(a) {
        z[a] = new v(a, 2, false, a, null, false, false);
      });
      "allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope".split(" ").forEach(function(a) {
        z[a] = new v(a, 3, false, a.toLowerCase(), null, false, false);
      });
      ["checked", "multiple", "muted", "selected"].forEach(function(a) {
        z[a] = new v(a, 3, true, a, null, false, false);
      });
      ["capture", "download"].forEach(function(a) {
        z[a] = new v(a, 4, false, a, null, false, false);
      });
      ["cols", "rows", "size", "span"].forEach(function(a) {
        z[a] = new v(a, 6, false, a, null, false, false);
      });
      ["rowSpan", "start"].forEach(function(a) {
        z[a] = new v(a, 5, false, a.toLowerCase(), null, false, false);
      });
      var ra = /[\-:]([a-z])/g;
      function sa(a) {
        return a[1].toUpperCase();
      }
      __name(sa, "sa");
      "accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height".split(" ").forEach(function(a) {
        var b = a.replace(
          ra,
          sa
        );
        z[b] = new v(b, 1, false, a, null, false, false);
      });
      "xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function(a) {
        var b = a.replace(ra, sa);
        z[b] = new v(b, 1, false, a, "http://www.w3.org/1999/xlink", false, false);
      });
      ["xml:base", "xml:lang", "xml:space"].forEach(function(a) {
        var b = a.replace(ra, sa);
        z[b] = new v(b, 1, false, a, "http://www.w3.org/XML/1998/namespace", false, false);
      });
      ["tabIndex", "crossOrigin"].forEach(function(a) {
        z[a] = new v(a, 1, false, a.toLowerCase(), null, false, false);
      });
      z.xlinkHref = new v("xlinkHref", 1, false, "xlink:href", "http://www.w3.org/1999/xlink", true, false);
      ["src", "href", "action", "formAction"].forEach(function(a) {
        z[a] = new v(a, 1, false, a.toLowerCase(), null, true, true);
      });
      function ta(a, b, c, d) {
        var e = z.hasOwnProperty(b) ? z[b] : null;
        if (null !== e ? 0 !== e.type : d || !(2 < b.length) || "o" !== b[0] && "O" !== b[0] || "n" !== b[1] && "N" !== b[1]) qa(b, c, e, d) && (c = null), d || null === e ? oa(b) && (null === c ? a.removeAttribute(b) : a.setAttribute(b, "" + c)) : e.mustUseProperty ? a[e.propertyName] = null === c ? 3 === e.type ? false : "" : c : (b = e.attributeName, d = e.attributeNamespace, null === c ? a.removeAttribute(b) : (e = e.type, c = 3 === e || 4 === e && true === c ? "" : "" + c, d ? a.setAttributeNS(d, b, c) : a.setAttribute(b, c)));
      }
      __name(ta, "ta");
      var ua = aa.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED;
      var va = Symbol.for("react.element");
      var wa = Symbol.for("react.portal");
      var ya = Symbol.for("react.fragment");
      var za = Symbol.for("react.strict_mode");
      var Aa = Symbol.for("react.profiler");
      var Ba = Symbol.for("react.provider");
      var Ca = Symbol.for("react.context");
      var Da = Symbol.for("react.forward_ref");
      var Ea = Symbol.for("react.suspense");
      var Fa = Symbol.for("react.suspense_list");
      var Ga = Symbol.for("react.memo");
      var Ha = Symbol.for("react.lazy");
      Symbol.for("react.scope");
      Symbol.for("react.debug_trace_mode");
      var Ia = Symbol.for("react.offscreen");
      Symbol.for("react.legacy_hidden");
      Symbol.for("react.cache");
      Symbol.for("react.tracing_marker");
      var Ja = Symbol.iterator;
      function Ka(a) {
        if (null === a || "object" !== typeof a) return null;
        a = Ja && a[Ja] || a["@@iterator"];
        return "function" === typeof a ? a : null;
      }
      __name(Ka, "Ka");
      var A = Object.assign;
      var La;
      function Ma(a) {
        if (void 0 === La) try {
          throw Error();
        } catch (c) {
          var b = c.stack.trim().match(/\n( *(at )?)/);
          La = b && b[1] || "";
        }
        return "\n" + La + a;
      }
      __name(Ma, "Ma");
      var Na = false;
      function Oa(a, b) {
        if (!a || Na) return "";
        Na = true;
        var c = Error.prepareStackTrace;
        Error.prepareStackTrace = void 0;
        try {
          if (b) if (b = /* @__PURE__ */ __name(function() {
            throw Error();
          }, "b"), Object.defineProperty(b.prototype, "props", { set: /* @__PURE__ */ __name(function() {
            throw Error();
          }, "set") }), "object" === typeof Reflect && Reflect.construct) {
            try {
              Reflect.construct(b, []);
            } catch (l) {
              var d = l;
            }
            Reflect.construct(a, [], b);
          } else {
            try {
              b.call();
            } catch (l) {
              d = l;
            }
            a.call(b.prototype);
          }
          else {
            try {
              throw Error();
            } catch (l) {
              d = l;
            }
            a();
          }
        } catch (l) {
          if (l && d && "string" === typeof l.stack) {
            for (var e = l.stack.split("\n"), f = d.stack.split("\n"), g = e.length - 1, h = f.length - 1; 1 <= g && 0 <= h && e[g] !== f[h]; ) h--;
            for (; 1 <= g && 0 <= h; g--, h--) if (e[g] !== f[h]) {
              if (1 !== g || 1 !== h) {
                do
                  if (g--, h--, 0 > h || e[g] !== f[h]) {
                    var k = "\n" + e[g].replace(" at new ", " at ");
                    a.displayName && k.includes("<anonymous>") && (k = k.replace("<anonymous>", a.displayName));
                    return k;
                  }
                while (1 <= g && 0 <= h);
              }
              break;
            }
          }
        } finally {
          Na = false, Error.prepareStackTrace = c;
        }
        return (a = a ? a.displayName || a.name : "") ? Ma(a) : "";
      }
      __name(Oa, "Oa");
      function Pa(a) {
        switch (a.tag) {
          case 5:
            return Ma(a.type);
          case 16:
            return Ma("Lazy");
          case 13:
            return Ma("Suspense");
          case 19:
            return Ma("SuspenseList");
          case 0:
          case 2:
          case 15:
            return a = Oa(a.type, false), a;
          case 11:
            return a = Oa(a.type.render, false), a;
          case 1:
            return a = Oa(a.type, true), a;
          default:
            return "";
        }
      }
      __name(Pa, "Pa");
      function Qa(a) {
        if (null == a) return null;
        if ("function" === typeof a) return a.displayName || a.name || null;
        if ("string" === typeof a) return a;
        switch (a) {
          case ya:
            return "Fragment";
          case wa:
            return "Portal";
          case Aa:
            return "Profiler";
          case za:
            return "StrictMode";
          case Ea:
            return "Suspense";
          case Fa:
            return "SuspenseList";
        }
        if ("object" === typeof a) switch (a.$$typeof) {
          case Ca:
            return (a.displayName || "Context") + ".Consumer";
          case Ba:
            return (a._context.displayName || "Context") + ".Provider";
          case Da:
            var b = a.render;
            a = a.displayName;
            a || (a = b.displayName || b.name || "", a = "" !== a ? "ForwardRef(" + a + ")" : "ForwardRef");
            return a;
          case Ga:
            return b = a.displayName || null, null !== b ? b : Qa(a.type) || "Memo";
          case Ha:
            b = a._payload;
            a = a._init;
            try {
              return Qa(a(b));
            } catch (c) {
            }
        }
        return null;
      }
      __name(Qa, "Qa");
      function Ra(a) {
        var b = a.type;
        switch (a.tag) {
          case 24:
            return "Cache";
          case 9:
            return (b.displayName || "Context") + ".Consumer";
          case 10:
            return (b._context.displayName || "Context") + ".Provider";
          case 18:
            return "DehydratedFragment";
          case 11:
            return a = b.render, a = a.displayName || a.name || "", b.displayName || ("" !== a ? "ForwardRef(" + a + ")" : "ForwardRef");
          case 7:
            return "Fragment";
          case 5:
            return b;
          case 4:
            return "Portal";
          case 3:
            return "Root";
          case 6:
            return "Text";
          case 16:
            return Qa(b);
          case 8:
            return b === za ? "StrictMode" : "Mode";
          case 22:
            return "Offscreen";
          case 12:
            return "Profiler";
          case 21:
            return "Scope";
          case 13:
            return "Suspense";
          case 19:
            return "SuspenseList";
          case 25:
            return "TracingMarker";
          case 1:
          case 0:
          case 17:
          case 2:
          case 14:
          case 15:
            if ("function" === typeof b) return b.displayName || b.name || null;
            if ("string" === typeof b) return b;
        }
        return null;
      }
      __name(Ra, "Ra");
      function Sa(a) {
        switch (typeof a) {
          case "boolean":
          case "number":
          case "string":
          case "undefined":
            return a;
          case "object":
            return a;
          default:
            return "";
        }
      }
      __name(Sa, "Sa");
      function Ta(a) {
        var b = a.type;
        return (a = a.nodeName) && "input" === a.toLowerCase() && ("checkbox" === b || "radio" === b);
      }
      __name(Ta, "Ta");
      function Ua(a) {
        var b = Ta(a) ? "checked" : "value", c = Object.getOwnPropertyDescriptor(a.constructor.prototype, b), d = "" + a[b];
        if (!a.hasOwnProperty(b) && "undefined" !== typeof c && "function" === typeof c.get && "function" === typeof c.set) {
          var e = c.get, f = c.set;
          Object.defineProperty(a, b, { configurable: true, get: /* @__PURE__ */ __name(function() {
            return e.call(this);
          }, "get"), set: /* @__PURE__ */ __name(function(a2) {
            d = "" + a2;
            f.call(this, a2);
          }, "set") });
          Object.defineProperty(a, b, { enumerable: c.enumerable });
          return { getValue: /* @__PURE__ */ __name(function() {
            return d;
          }, "getValue"), setValue: /* @__PURE__ */ __name(function(a2) {
            d = "" + a2;
          }, "setValue"), stopTracking: /* @__PURE__ */ __name(function() {
            a._valueTracker = null;
            delete a[b];
          }, "stopTracking") };
        }
      }
      __name(Ua, "Ua");
      function Va(a) {
        a._valueTracker || (a._valueTracker = Ua(a));
      }
      __name(Va, "Va");
      function Wa(a) {
        if (!a) return false;
        var b = a._valueTracker;
        if (!b) return true;
        var c = b.getValue();
        var d = "";
        a && (d = Ta(a) ? a.checked ? "true" : "false" : a.value);
        a = d;
        return a !== c ? (b.setValue(a), true) : false;
      }
      __name(Wa, "Wa");
      function Xa(a) {
        a = a || ("undefined" !== typeof document ? document : void 0);
        if ("undefined" === typeof a) return null;
        try {
          return a.activeElement || a.body;
        } catch (b) {
          return a.body;
        }
      }
      __name(Xa, "Xa");
      function Ya(a, b) {
        var c = b.checked;
        return A({}, b, { defaultChecked: void 0, defaultValue: void 0, value: void 0, checked: null != c ? c : a._wrapperState.initialChecked });
      }
      __name(Ya, "Ya");
      function Za(a, b) {
        var c = null == b.defaultValue ? "" : b.defaultValue, d = null != b.checked ? b.checked : b.defaultChecked;
        c = Sa(null != b.value ? b.value : c);
        a._wrapperState = { initialChecked: d, initialValue: c, controlled: "checkbox" === b.type || "radio" === b.type ? null != b.checked : null != b.value };
      }
      __name(Za, "Za");
      function ab(a, b) {
        b = b.checked;
        null != b && ta(a, "checked", b, false);
      }
      __name(ab, "ab");
      function bb(a, b) {
        ab(a, b);
        var c = Sa(b.value), d = b.type;
        if (null != c) if ("number" === d) {
          if (0 === c && "" === a.value || a.value != c) a.value = "" + c;
        } else a.value !== "" + c && (a.value = "" + c);
        else if ("submit" === d || "reset" === d) {
          a.removeAttribute("value");
          return;
        }
        b.hasOwnProperty("value") ? cb(a, b.type, c) : b.hasOwnProperty("defaultValue") && cb(a, b.type, Sa(b.defaultValue));
        null == b.checked && null != b.defaultChecked && (a.defaultChecked = !!b.defaultChecked);
      }
      __name(bb, "bb");
      function db(a, b, c) {
        if (b.hasOwnProperty("value") || b.hasOwnProperty("defaultValue")) {
          var d = b.type;
          if (!("submit" !== d && "reset" !== d || void 0 !== b.value && null !== b.value)) return;
          b = "" + a._wrapperState.initialValue;
          c || b === a.value || (a.value = b);
          a.defaultValue = b;
        }
        c = a.name;
        "" !== c && (a.name = "");
        a.defaultChecked = !!a._wrapperState.initialChecked;
        "" !== c && (a.name = c);
      }
      __name(db, "db");
      function cb(a, b, c) {
        if ("number" !== b || Xa(a.ownerDocument) !== a) null == c ? a.defaultValue = "" + a._wrapperState.initialValue : a.defaultValue !== "" + c && (a.defaultValue = "" + c);
      }
      __name(cb, "cb");
      var eb = Array.isArray;
      function fb(a, b, c, d) {
        a = a.options;
        if (b) {
          b = {};
          for (var e = 0; e < c.length; e++) b["$" + c[e]] = true;
          for (c = 0; c < a.length; c++) e = b.hasOwnProperty("$" + a[c].value), a[c].selected !== e && (a[c].selected = e), e && d && (a[c].defaultSelected = true);
        } else {
          c = "" + Sa(c);
          b = null;
          for (e = 0; e < a.length; e++) {
            if (a[e].value === c) {
              a[e].selected = true;
              d && (a[e].defaultSelected = true);
              return;
            }
            null !== b || a[e].disabled || (b = a[e]);
          }
          null !== b && (b.selected = true);
        }
      }
      __name(fb, "fb");
      function gb(a, b) {
        if (null != b.dangerouslySetInnerHTML) throw Error(p(91));
        return A({}, b, { value: void 0, defaultValue: void 0, children: "" + a._wrapperState.initialValue });
      }
      __name(gb, "gb");
      function hb(a, b) {
        var c = b.value;
        if (null == c) {
          c = b.children;
          b = b.defaultValue;
          if (null != c) {
            if (null != b) throw Error(p(92));
            if (eb(c)) {
              if (1 < c.length) throw Error(p(93));
              c = c[0];
            }
            b = c;
          }
          null == b && (b = "");
          c = b;
        }
        a._wrapperState = { initialValue: Sa(c) };
      }
      __name(hb, "hb");
      function ib(a, b) {
        var c = Sa(b.value), d = Sa(b.defaultValue);
        null != c && (c = "" + c, c !== a.value && (a.value = c), null == b.defaultValue && a.defaultValue !== c && (a.defaultValue = c));
        null != d && (a.defaultValue = "" + d);
      }
      __name(ib, "ib");
      function jb(a) {
        var b = a.textContent;
        b === a._wrapperState.initialValue && "" !== b && null !== b && (a.value = b);
      }
      __name(jb, "jb");
      function kb(a) {
        switch (a) {
          case "svg":
            return "http://www.w3.org/2000/svg";
          case "math":
            return "http://www.w3.org/1998/Math/MathML";
          default:
            return "http://www.w3.org/1999/xhtml";
        }
      }
      __name(kb, "kb");
      function lb(a, b) {
        return null == a || "http://www.w3.org/1999/xhtml" === a ? kb(b) : "http://www.w3.org/2000/svg" === a && "foreignObject" === b ? "http://www.w3.org/1999/xhtml" : a;
      }
      __name(lb, "lb");
      var mb;
      var nb = (function(a) {
        return "undefined" !== typeof MSApp && MSApp.execUnsafeLocalFunction ? function(b, c, d, e) {
          MSApp.execUnsafeLocalFunction(function() {
            return a(b, c, d, e);
          });
        } : a;
      })(function(a, b) {
        if ("http://www.w3.org/2000/svg" !== a.namespaceURI || "innerHTML" in a) a.innerHTML = b;
        else {
          mb = mb || document.createElement("div");
          mb.innerHTML = "<svg>" + b.valueOf().toString() + "</svg>";
          for (b = mb.firstChild; a.firstChild; ) a.removeChild(a.firstChild);
          for (; b.firstChild; ) a.appendChild(b.firstChild);
        }
      });
      function ob(a, b) {
        if (b) {
          var c = a.firstChild;
          if (c && c === a.lastChild && 3 === c.nodeType) {
            c.nodeValue = b;
            return;
          }
        }
        a.textContent = b;
      }
      __name(ob, "ob");
      var pb = {
        animationIterationCount: true,
        aspectRatio: true,
        borderImageOutset: true,
        borderImageSlice: true,
        borderImageWidth: true,
        boxFlex: true,
        boxFlexGroup: true,
        boxOrdinalGroup: true,
        columnCount: true,
        columns: true,
        flex: true,
        flexGrow: true,
        flexPositive: true,
        flexShrink: true,
        flexNegative: true,
        flexOrder: true,
        gridArea: true,
        gridRow: true,
        gridRowEnd: true,
        gridRowSpan: true,
        gridRowStart: true,
        gridColumn: true,
        gridColumnEnd: true,
        gridColumnSpan: true,
        gridColumnStart: true,
        fontWeight: true,
        lineClamp: true,
        lineHeight: true,
        opacity: true,
        order: true,
        orphans: true,
        tabSize: true,
        widows: true,
        zIndex: true,
        zoom: true,
        fillOpacity: true,
        floodOpacity: true,
        stopOpacity: true,
        strokeDasharray: true,
        strokeDashoffset: true,
        strokeMiterlimit: true,
        strokeOpacity: true,
        strokeWidth: true
      };
      var qb = ["Webkit", "ms", "Moz", "O"];
      Object.keys(pb).forEach(function(a) {
        qb.forEach(function(b) {
          b = b + a.charAt(0).toUpperCase() + a.substring(1);
          pb[b] = pb[a];
        });
      });
      function rb(a, b, c) {
        return null == b || "boolean" === typeof b || "" === b ? "" : c || "number" !== typeof b || 0 === b || pb.hasOwnProperty(a) && pb[a] ? ("" + b).trim() : b + "px";
      }
      __name(rb, "rb");
      function sb(a, b) {
        a = a.style;
        for (var c in b) if (b.hasOwnProperty(c)) {
          var d = 0 === c.indexOf("--"), e = rb(c, b[c], d);
          "float" === c && (c = "cssFloat");
          d ? a.setProperty(c, e) : a[c] = e;
        }
      }
      __name(sb, "sb");
      var tb = A({ menuitem: true }, { area: true, base: true, br: true, col: true, embed: true, hr: true, img: true, input: true, keygen: true, link: true, meta: true, param: true, source: true, track: true, wbr: true });
      function ub(a, b) {
        if (b) {
          if (tb[a] && (null != b.children || null != b.dangerouslySetInnerHTML)) throw Error(p(137, a));
          if (null != b.dangerouslySetInnerHTML) {
            if (null != b.children) throw Error(p(60));
            if ("object" !== typeof b.dangerouslySetInnerHTML || !("__html" in b.dangerouslySetInnerHTML)) throw Error(p(61));
          }
          if (null != b.style && "object" !== typeof b.style) throw Error(p(62));
        }
      }
      __name(ub, "ub");
      function vb(a, b) {
        if (-1 === a.indexOf("-")) return "string" === typeof b.is;
        switch (a) {
          case "annotation-xml":
          case "color-profile":
          case "font-face":
          case "font-face-src":
          case "font-face-uri":
          case "font-face-format":
          case "font-face-name":
          case "missing-glyph":
            return false;
          default:
            return true;
        }
      }
      __name(vb, "vb");
      var wb = null;
      function xb(a) {
        a = a.target || a.srcElement || window;
        a.correspondingUseElement && (a = a.correspondingUseElement);
        return 3 === a.nodeType ? a.parentNode : a;
      }
      __name(xb, "xb");
      var yb = null;
      var zb = null;
      var Ab = null;
      function Bb(a) {
        if (a = Cb(a)) {
          if ("function" !== typeof yb) throw Error(p(280));
          var b = a.stateNode;
          b && (b = Db(b), yb(a.stateNode, a.type, b));
        }
      }
      __name(Bb, "Bb");
      function Eb(a) {
        zb ? Ab ? Ab.push(a) : Ab = [a] : zb = a;
      }
      __name(Eb, "Eb");
      function Fb() {
        if (zb) {
          var a = zb, b = Ab;
          Ab = zb = null;
          Bb(a);
          if (b) for (a = 0; a < b.length; a++) Bb(b[a]);
        }
      }
      __name(Fb, "Fb");
      function Gb(a, b) {
        return a(b);
      }
      __name(Gb, "Gb");
      function Hb() {
      }
      __name(Hb, "Hb");
      var Ib = false;
      function Jb(a, b, c) {
        if (Ib) return a(b, c);
        Ib = true;
        try {
          return Gb(a, b, c);
        } finally {
          if (Ib = false, null !== zb || null !== Ab) Hb(), Fb();
        }
      }
      __name(Jb, "Jb");
      function Kb(a, b) {
        var c = a.stateNode;
        if (null === c) return null;
        var d = Db(c);
        if (null === d) return null;
        c = d[b];
        a: switch (b) {
          case "onClick":
          case "onClickCapture":
          case "onDoubleClick":
          case "onDoubleClickCapture":
          case "onMouseDown":
          case "onMouseDownCapture":
          case "onMouseMove":
          case "onMouseMoveCapture":
          case "onMouseUp":
          case "onMouseUpCapture":
          case "onMouseEnter":
            (d = !d.disabled) || (a = a.type, d = !("button" === a || "input" === a || "select" === a || "textarea" === a));
            a = !d;
            break a;
          default:
            a = false;
        }
        if (a) return null;
        if (c && "function" !== typeof c) throw Error(p(231, b, typeof c));
        return c;
      }
      __name(Kb, "Kb");
      var Lb = false;
      if (ia) try {
        Mb = {};
        Object.defineProperty(Mb, "passive", { get: /* @__PURE__ */ __name(function() {
          Lb = true;
        }, "get") });
        window.addEventListener("test", Mb, Mb);
        window.removeEventListener("test", Mb, Mb);
      } catch (a) {
        Lb = false;
      }
      var Mb;
      function Nb(a, b, c, d, e, f, g, h, k) {
        var l = Array.prototype.slice.call(arguments, 3);
        try {
          b.apply(c, l);
        } catch (m) {
          this.onError(m);
        }
      }
      __name(Nb, "Nb");
      var Ob = false;
      var Pb = null;
      var Qb = false;
      var Rb = null;
      var Sb = { onError: /* @__PURE__ */ __name(function(a) {
        Ob = true;
        Pb = a;
      }, "onError") };
      function Tb(a, b, c, d, e, f, g, h, k) {
        Ob = false;
        Pb = null;
        Nb.apply(Sb, arguments);
      }
      __name(Tb, "Tb");
      function Ub(a, b, c, d, e, f, g, h, k) {
        Tb.apply(this, arguments);
        if (Ob) {
          if (Ob) {
            var l = Pb;
            Ob = false;
            Pb = null;
          } else throw Error(p(198));
          Qb || (Qb = true, Rb = l);
        }
      }
      __name(Ub, "Ub");
      function Vb(a) {
        var b = a, c = a;
        if (a.alternate) for (; b.return; ) b = b.return;
        else {
          a = b;
          do
            b = a, 0 !== (b.flags & 4098) && (c = b.return), a = b.return;
          while (a);
        }
        return 3 === b.tag ? c : null;
      }
      __name(Vb, "Vb");
      function Wb(a) {
        if (13 === a.tag) {
          var b = a.memoizedState;
          null === b && (a = a.alternate, null !== a && (b = a.memoizedState));
          if (null !== b) return b.dehydrated;
        }
        return null;
      }
      __name(Wb, "Wb");
      function Xb(a) {
        if (Vb(a) !== a) throw Error(p(188));
      }
      __name(Xb, "Xb");
      function Yb(a) {
        var b = a.alternate;
        if (!b) {
          b = Vb(a);
          if (null === b) throw Error(p(188));
          return b !== a ? null : a;
        }
        for (var c = a, d = b; ; ) {
          var e = c.return;
          if (null === e) break;
          var f = e.alternate;
          if (null === f) {
            d = e.return;
            if (null !== d) {
              c = d;
              continue;
            }
            break;
          }
          if (e.child === f.child) {
            for (f = e.child; f; ) {
              if (f === c) return Xb(e), a;
              if (f === d) return Xb(e), b;
              f = f.sibling;
            }
            throw Error(p(188));
          }
          if (c.return !== d.return) c = e, d = f;
          else {
            for (var g = false, h = e.child; h; ) {
              if (h === c) {
                g = true;
                c = e;
                d = f;
                break;
              }
              if (h === d) {
                g = true;
                d = e;
                c = f;
                break;
              }
              h = h.sibling;
            }
            if (!g) {
              for (h = f.child; h; ) {
                if (h === c) {
                  g = true;
                  c = f;
                  d = e;
                  break;
                }
                if (h === d) {
                  g = true;
                  d = f;
                  c = e;
                  break;
                }
                h = h.sibling;
              }
              if (!g) throw Error(p(189));
            }
          }
          if (c.alternate !== d) throw Error(p(190));
        }
        if (3 !== c.tag) throw Error(p(188));
        return c.stateNode.current === c ? a : b;
      }
      __name(Yb, "Yb");
      function Zb(a) {
        a = Yb(a);
        return null !== a ? $b(a) : null;
      }
      __name(Zb, "Zb");
      function $b(a) {
        if (5 === a.tag || 6 === a.tag) return a;
        for (a = a.child; null !== a; ) {
          var b = $b(a);
          if (null !== b) return b;
          a = a.sibling;
        }
        return null;
      }
      __name($b, "$b");
      var ac = ca.unstable_scheduleCallback;
      var bc = ca.unstable_cancelCallback;
      var cc = ca.unstable_shouldYield;
      var dc = ca.unstable_requestPaint;
      var B = ca.unstable_now;
      var ec = ca.unstable_getCurrentPriorityLevel;
      var fc = ca.unstable_ImmediatePriority;
      var gc = ca.unstable_UserBlockingPriority;
      var hc = ca.unstable_NormalPriority;
      var ic = ca.unstable_LowPriority;
      var jc = ca.unstable_IdlePriority;
      var kc = null;
      var lc = null;
      function mc(a) {
        if (lc && "function" === typeof lc.onCommitFiberRoot) try {
          lc.onCommitFiberRoot(kc, a, void 0, 128 === (a.current.flags & 128));
        } catch (b) {
        }
      }
      __name(mc, "mc");
      var oc = Math.clz32 ? Math.clz32 : nc;
      var pc = Math.log;
      var qc = Math.LN2;
      function nc(a) {
        a >>>= 0;
        return 0 === a ? 32 : 31 - (pc(a) / qc | 0) | 0;
      }
      __name(nc, "nc");
      var rc = 64;
      var sc = 4194304;
      function tc(a) {
        switch (a & -a) {
          case 1:
            return 1;
          case 2:
            return 2;
          case 4:
            return 4;
          case 8:
            return 8;
          case 16:
            return 16;
          case 32:
            return 32;
          case 64:
          case 128:
          case 256:
          case 512:
          case 1024:
          case 2048:
          case 4096:
          case 8192:
          case 16384:
          case 32768:
          case 65536:
          case 131072:
          case 262144:
          case 524288:
          case 1048576:
          case 2097152:
            return a & 4194240;
          case 4194304:
          case 8388608:
          case 16777216:
          case 33554432:
          case 67108864:
            return a & 130023424;
          case 134217728:
            return 134217728;
          case 268435456:
            return 268435456;
          case 536870912:
            return 536870912;
          case 1073741824:
            return 1073741824;
          default:
            return a;
        }
      }
      __name(tc, "tc");
      function uc(a, b) {
        var c = a.pendingLanes;
        if (0 === c) return 0;
        var d = 0, e = a.suspendedLanes, f = a.pingedLanes, g = c & 268435455;
        if (0 !== g) {
          var h = g & ~e;
          0 !== h ? d = tc(h) : (f &= g, 0 !== f && (d = tc(f)));
        } else g = c & ~e, 0 !== g ? d = tc(g) : 0 !== f && (d = tc(f));
        if (0 === d) return 0;
        if (0 !== b && b !== d && 0 === (b & e) && (e = d & -d, f = b & -b, e >= f || 16 === e && 0 !== (f & 4194240))) return b;
        0 !== (d & 4) && (d |= c & 16);
        b = a.entangledLanes;
        if (0 !== b) for (a = a.entanglements, b &= d; 0 < b; ) c = 31 - oc(b), e = 1 << c, d |= a[c], b &= ~e;
        return d;
      }
      __name(uc, "uc");
      function vc(a, b) {
        switch (a) {
          case 1:
          case 2:
          case 4:
            return b + 250;
          case 8:
          case 16:
          case 32:
          case 64:
          case 128:
          case 256:
          case 512:
          case 1024:
          case 2048:
          case 4096:
          case 8192:
          case 16384:
          case 32768:
          case 65536:
          case 131072:
          case 262144:
          case 524288:
          case 1048576:
          case 2097152:
            return b + 5e3;
          case 4194304:
          case 8388608:
          case 16777216:
          case 33554432:
          case 67108864:
            return -1;
          case 134217728:
          case 268435456:
          case 536870912:
          case 1073741824:
            return -1;
          default:
            return -1;
        }
      }
      __name(vc, "vc");
      function wc(a, b) {
        for (var c = a.suspendedLanes, d = a.pingedLanes, e = a.expirationTimes, f = a.pendingLanes; 0 < f; ) {
          var g = 31 - oc(f), h = 1 << g, k = e[g];
          if (-1 === k) {
            if (0 === (h & c) || 0 !== (h & d)) e[g] = vc(h, b);
          } else k <= b && (a.expiredLanes |= h);
          f &= ~h;
        }
      }
      __name(wc, "wc");
      function xc(a) {
        a = a.pendingLanes & -1073741825;
        return 0 !== a ? a : a & 1073741824 ? 1073741824 : 0;
      }
      __name(xc, "xc");
      function yc() {
        var a = rc;
        rc <<= 1;
        0 === (rc & 4194240) && (rc = 64);
        return a;
      }
      __name(yc, "yc");
      function zc(a) {
        for (var b = [], c = 0; 31 > c; c++) b.push(a);
        return b;
      }
      __name(zc, "zc");
      function Ac(a, b, c) {
        a.pendingLanes |= b;
        536870912 !== b && (a.suspendedLanes = 0, a.pingedLanes = 0);
        a = a.eventTimes;
        b = 31 - oc(b);
        a[b] = c;
      }
      __name(Ac, "Ac");
      function Bc(a, b) {
        var c = a.pendingLanes & ~b;
        a.pendingLanes = b;
        a.suspendedLanes = 0;
        a.pingedLanes = 0;
        a.expiredLanes &= b;
        a.mutableReadLanes &= b;
        a.entangledLanes &= b;
        b = a.entanglements;
        var d = a.eventTimes;
        for (a = a.expirationTimes; 0 < c; ) {
          var e = 31 - oc(c), f = 1 << e;
          b[e] = 0;
          d[e] = -1;
          a[e] = -1;
          c &= ~f;
        }
      }
      __name(Bc, "Bc");
      function Cc(a, b) {
        var c = a.entangledLanes |= b;
        for (a = a.entanglements; c; ) {
          var d = 31 - oc(c), e = 1 << d;
          e & b | a[d] & b && (a[d] |= b);
          c &= ~e;
        }
      }
      __name(Cc, "Cc");
      var C = 0;
      function Dc(a) {
        a &= -a;
        return 1 < a ? 4 < a ? 0 !== (a & 268435455) ? 16 : 536870912 : 4 : 1;
      }
      __name(Dc, "Dc");
      var Ec;
      var Fc;
      var Gc;
      var Hc;
      var Ic;
      var Jc = false;
      var Kc = [];
      var Lc = null;
      var Mc = null;
      var Nc = null;
      var Oc = /* @__PURE__ */ new Map();
      var Pc = /* @__PURE__ */ new Map();
      var Qc = [];
      var Rc = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset submit".split(" ");
      function Sc(a, b) {
        switch (a) {
          case "focusin":
          case "focusout":
            Lc = null;
            break;
          case "dragenter":
          case "dragleave":
            Mc = null;
            break;
          case "mouseover":
          case "mouseout":
            Nc = null;
            break;
          case "pointerover":
          case "pointerout":
            Oc.delete(b.pointerId);
            break;
          case "gotpointercapture":
          case "lostpointercapture":
            Pc.delete(b.pointerId);
        }
      }
      __name(Sc, "Sc");
      function Tc(a, b, c, d, e, f) {
        if (null === a || a.nativeEvent !== f) return a = { blockedOn: b, domEventName: c, eventSystemFlags: d, nativeEvent: f, targetContainers: [e] }, null !== b && (b = Cb(b), null !== b && Fc(b)), a;
        a.eventSystemFlags |= d;
        b = a.targetContainers;
        null !== e && -1 === b.indexOf(e) && b.push(e);
        return a;
      }
      __name(Tc, "Tc");
      function Uc(a, b, c, d, e) {
        switch (b) {
          case "focusin":
            return Lc = Tc(Lc, a, b, c, d, e), true;
          case "dragenter":
            return Mc = Tc(Mc, a, b, c, d, e), true;
          case "mouseover":
            return Nc = Tc(Nc, a, b, c, d, e), true;
          case "pointerover":
            var f = e.pointerId;
            Oc.set(f, Tc(Oc.get(f) || null, a, b, c, d, e));
            return true;
          case "gotpointercapture":
            return f = e.pointerId, Pc.set(f, Tc(Pc.get(f) || null, a, b, c, d, e)), true;
        }
        return false;
      }
      __name(Uc, "Uc");
      function Vc(a) {
        var b = Wc(a.target);
        if (null !== b) {
          var c = Vb(b);
          if (null !== c) {
            if (b = c.tag, 13 === b) {
              if (b = Wb(c), null !== b) {
                a.blockedOn = b;
                Ic(a.priority, function() {
                  Gc(c);
                });
                return;
              }
            } else if (3 === b && c.stateNode.current.memoizedState.isDehydrated) {
              a.blockedOn = 3 === c.tag ? c.stateNode.containerInfo : null;
              return;
            }
          }
        }
        a.blockedOn = null;
      }
      __name(Vc, "Vc");
      function Xc(a) {
        if (null !== a.blockedOn) return false;
        for (var b = a.targetContainers; 0 < b.length; ) {
          var c = Yc(a.domEventName, a.eventSystemFlags, b[0], a.nativeEvent);
          if (null === c) {
            c = a.nativeEvent;
            var d = new c.constructor(c.type, c);
            wb = d;
            c.target.dispatchEvent(d);
            wb = null;
          } else return b = Cb(c), null !== b && Fc(b), a.blockedOn = c, false;
          b.shift();
        }
        return true;
      }
      __name(Xc, "Xc");
      function Zc(a, b, c) {
        Xc(a) && c.delete(b);
      }
      __name(Zc, "Zc");
      function $c() {
        Jc = false;
        null !== Lc && Xc(Lc) && (Lc = null);
        null !== Mc && Xc(Mc) && (Mc = null);
        null !== Nc && Xc(Nc) && (Nc = null);
        Oc.forEach(Zc);
        Pc.forEach(Zc);
      }
      __name($c, "$c");
      function ad(a, b) {
        a.blockedOn === b && (a.blockedOn = null, Jc || (Jc = true, ca.unstable_scheduleCallback(ca.unstable_NormalPriority, $c)));
      }
      __name(ad, "ad");
      function bd(a) {
        function b(b2) {
          return ad(b2, a);
        }
        __name(b, "b");
        if (0 < Kc.length) {
          ad(Kc[0], a);
          for (var c = 1; c < Kc.length; c++) {
            var d = Kc[c];
            d.blockedOn === a && (d.blockedOn = null);
          }
        }
        null !== Lc && ad(Lc, a);
        null !== Mc && ad(Mc, a);
        null !== Nc && ad(Nc, a);
        Oc.forEach(b);
        Pc.forEach(b);
        for (c = 0; c < Qc.length; c++) d = Qc[c], d.blockedOn === a && (d.blockedOn = null);
        for (; 0 < Qc.length && (c = Qc[0], null === c.blockedOn); ) Vc(c), null === c.blockedOn && Qc.shift();
      }
      __name(bd, "bd");
      var cd = ua.ReactCurrentBatchConfig;
      var dd = true;
      function ed(a, b, c, d) {
        var e = C, f = cd.transition;
        cd.transition = null;
        try {
          C = 1, fd(a, b, c, d);
        } finally {
          C = e, cd.transition = f;
        }
      }
      __name(ed, "ed");
      function gd(a, b, c, d) {
        var e = C, f = cd.transition;
        cd.transition = null;
        try {
          C = 4, fd(a, b, c, d);
        } finally {
          C = e, cd.transition = f;
        }
      }
      __name(gd, "gd");
      function fd(a, b, c, d) {
        if (dd) {
          var e = Yc(a, b, c, d);
          if (null === e) hd(a, b, d, id, c), Sc(a, d);
          else if (Uc(e, a, b, c, d)) d.stopPropagation();
          else if (Sc(a, d), b & 4 && -1 < Rc.indexOf(a)) {
            for (; null !== e; ) {
              var f = Cb(e);
              null !== f && Ec(f);
              f = Yc(a, b, c, d);
              null === f && hd(a, b, d, id, c);
              if (f === e) break;
              e = f;
            }
            null !== e && d.stopPropagation();
          } else hd(a, b, d, null, c);
        }
      }
      __name(fd, "fd");
      var id = null;
      function Yc(a, b, c, d) {
        id = null;
        a = xb(d);
        a = Wc(a);
        if (null !== a) if (b = Vb(a), null === b) a = null;
        else if (c = b.tag, 13 === c) {
          a = Wb(b);
          if (null !== a) return a;
          a = null;
        } else if (3 === c) {
          if (b.stateNode.current.memoizedState.isDehydrated) return 3 === b.tag ? b.stateNode.containerInfo : null;
          a = null;
        } else b !== a && (a = null);
        id = a;
        return null;
      }
      __name(Yc, "Yc");
      function jd(a) {
        switch (a) {
          case "cancel":
          case "click":
          case "close":
          case "contextmenu":
          case "copy":
          case "cut":
          case "auxclick":
          case "dblclick":
          case "dragend":
          case "dragstart":
          case "drop":
          case "focusin":
          case "focusout":
          case "input":
          case "invalid":
          case "keydown":
          case "keypress":
          case "keyup":
          case "mousedown":
          case "mouseup":
          case "paste":
          case "pause":
          case "play":
          case "pointercancel":
          case "pointerdown":
          case "pointerup":
          case "ratechange":
          case "reset":
          case "resize":
          case "seeked":
          case "submit":
          case "touchcancel":
          case "touchend":
          case "touchstart":
          case "volumechange":
          case "change":
          case "selectionchange":
          case "textInput":
          case "compositionstart":
          case "compositionend":
          case "compositionupdate":
          case "beforeblur":
          case "afterblur":
          case "beforeinput":
          case "blur":
          case "fullscreenchange":
          case "focus":
          case "hashchange":
          case "popstate":
          case "select":
          case "selectstart":
            return 1;
          case "drag":
          case "dragenter":
          case "dragexit":
          case "dragleave":
          case "dragover":
          case "mousemove":
          case "mouseout":
          case "mouseover":
          case "pointermove":
          case "pointerout":
          case "pointerover":
          case "scroll":
          case "toggle":
          case "touchmove":
          case "wheel":
          case "mouseenter":
          case "mouseleave":
          case "pointerenter":
          case "pointerleave":
            return 4;
          case "message":
            switch (ec()) {
              case fc:
                return 1;
              case gc:
                return 4;
              case hc:
              case ic:
                return 16;
              case jc:
                return 536870912;
              default:
                return 16;
            }
          default:
            return 16;
        }
      }
      __name(jd, "jd");
      var kd = null;
      var ld = null;
      var md = null;
      function nd() {
        if (md) return md;
        var a, b = ld, c = b.length, d, e = "value" in kd ? kd.value : kd.textContent, f = e.length;
        for (a = 0; a < c && b[a] === e[a]; a++) ;
        var g = c - a;
        for (d = 1; d <= g && b[c - d] === e[f - d]; d++) ;
        return md = e.slice(a, 1 < d ? 1 - d : void 0);
      }
      __name(nd, "nd");
      function od(a) {
        var b = a.keyCode;
        "charCode" in a ? (a = a.charCode, 0 === a && 13 === b && (a = 13)) : a = b;
        10 === a && (a = 13);
        return 32 <= a || 13 === a ? a : 0;
      }
      __name(od, "od");
      function pd() {
        return true;
      }
      __name(pd, "pd");
      function qd() {
        return false;
      }
      __name(qd, "qd");
      function rd(a) {
        function b(b2, d, e, f, g) {
          this._reactName = b2;
          this._targetInst = e;
          this.type = d;
          this.nativeEvent = f;
          this.target = g;
          this.currentTarget = null;
          for (var c in a) a.hasOwnProperty(c) && (b2 = a[c], this[c] = b2 ? b2(f) : f[c]);
          this.isDefaultPrevented = (null != f.defaultPrevented ? f.defaultPrevented : false === f.returnValue) ? pd : qd;
          this.isPropagationStopped = qd;
          return this;
        }
        __name(b, "b");
        A(b.prototype, { preventDefault: /* @__PURE__ */ __name(function() {
          this.defaultPrevented = true;
          var a2 = this.nativeEvent;
          a2 && (a2.preventDefault ? a2.preventDefault() : "unknown" !== typeof a2.returnValue && (a2.returnValue = false), this.isDefaultPrevented = pd);
        }, "preventDefault"), stopPropagation: /* @__PURE__ */ __name(function() {
          var a2 = this.nativeEvent;
          a2 && (a2.stopPropagation ? a2.stopPropagation() : "unknown" !== typeof a2.cancelBubble && (a2.cancelBubble = true), this.isPropagationStopped = pd);
        }, "stopPropagation"), persist: /* @__PURE__ */ __name(function() {
        }, "persist"), isPersistent: pd });
        return b;
      }
      __name(rd, "rd");
      var sd = { eventPhase: 0, bubbles: 0, cancelable: 0, timeStamp: /* @__PURE__ */ __name(function(a) {
        return a.timeStamp || Date.now();
      }, "timeStamp"), defaultPrevented: 0, isTrusted: 0 };
      var td = rd(sd);
      var ud = A({}, sd, { view: 0, detail: 0 });
      var vd = rd(ud);
      var wd;
      var xd;
      var yd;
      var Ad = A({}, ud, { screenX: 0, screenY: 0, clientX: 0, clientY: 0, pageX: 0, pageY: 0, ctrlKey: 0, shiftKey: 0, altKey: 0, metaKey: 0, getModifierState: zd, button: 0, buttons: 0, relatedTarget: /* @__PURE__ */ __name(function(a) {
        return void 0 === a.relatedTarget ? a.fromElement === a.srcElement ? a.toElement : a.fromElement : a.relatedTarget;
      }, "relatedTarget"), movementX: /* @__PURE__ */ __name(function(a) {
        if ("movementX" in a) return a.movementX;
        a !== yd && (yd && "mousemove" === a.type ? (wd = a.screenX - yd.screenX, xd = a.screenY - yd.screenY) : xd = wd = 0, yd = a);
        return wd;
      }, "movementX"), movementY: /* @__PURE__ */ __name(function(a) {
        return "movementY" in a ? a.movementY : xd;
      }, "movementY") });
      var Bd = rd(Ad);
      var Cd = A({}, Ad, { dataTransfer: 0 });
      var Dd = rd(Cd);
      var Ed = A({}, ud, { relatedTarget: 0 });
      var Fd = rd(Ed);
      var Gd = A({}, sd, { animationName: 0, elapsedTime: 0, pseudoElement: 0 });
      var Hd = rd(Gd);
      var Id = A({}, sd, { clipboardData: /* @__PURE__ */ __name(function(a) {
        return "clipboardData" in a ? a.clipboardData : window.clipboardData;
      }, "clipboardData") });
      var Jd = rd(Id);
      var Kd = A({}, sd, { data: 0 });
      var Ld = rd(Kd);
      var Md = {
        Esc: "Escape",
        Spacebar: " ",
        Left: "ArrowLeft",
        Up: "ArrowUp",
        Right: "ArrowRight",
        Down: "ArrowDown",
        Del: "Delete",
        Win: "OS",
        Menu: "ContextMenu",
        Apps: "ContextMenu",
        Scroll: "ScrollLock",
        MozPrintableKey: "Unidentified"
      };
      var Nd = {
        8: "Backspace",
        9: "Tab",
        12: "Clear",
        13: "Enter",
        16: "Shift",
        17: "Control",
        18: "Alt",
        19: "Pause",
        20: "CapsLock",
        27: "Escape",
        32: " ",
        33: "PageUp",
        34: "PageDown",
        35: "End",
        36: "Home",
        37: "ArrowLeft",
        38: "ArrowUp",
        39: "ArrowRight",
        40: "ArrowDown",
        45: "Insert",
        46: "Delete",
        112: "F1",
        113: "F2",
        114: "F3",
        115: "F4",
        116: "F5",
        117: "F6",
        118: "F7",
        119: "F8",
        120: "F9",
        121: "F10",
        122: "F11",
        123: "F12",
        144: "NumLock",
        145: "ScrollLock",
        224: "Meta"
      };
      var Od = { Alt: "altKey", Control: "ctrlKey", Meta: "metaKey", Shift: "shiftKey" };
      function Pd(a) {
        var b = this.nativeEvent;
        return b.getModifierState ? b.getModifierState(a) : (a = Od[a]) ? !!b[a] : false;
      }
      __name(Pd, "Pd");
      function zd() {
        return Pd;
      }
      __name(zd, "zd");
      var Qd = A({}, ud, { key: /* @__PURE__ */ __name(function(a) {
        if (a.key) {
          var b = Md[a.key] || a.key;
          if ("Unidentified" !== b) return b;
        }
        return "keypress" === a.type ? (a = od(a), 13 === a ? "Enter" : String.fromCharCode(a)) : "keydown" === a.type || "keyup" === a.type ? Nd[a.keyCode] || "Unidentified" : "";
      }, "key"), code: 0, location: 0, ctrlKey: 0, shiftKey: 0, altKey: 0, metaKey: 0, repeat: 0, locale: 0, getModifierState: zd, charCode: /* @__PURE__ */ __name(function(a) {
        return "keypress" === a.type ? od(a) : 0;
      }, "charCode"), keyCode: /* @__PURE__ */ __name(function(a) {
        return "keydown" === a.type || "keyup" === a.type ? a.keyCode : 0;
      }, "keyCode"), which: /* @__PURE__ */ __name(function(a) {
        return "keypress" === a.type ? od(a) : "keydown" === a.type || "keyup" === a.type ? a.keyCode : 0;
      }, "which") });
      var Rd = rd(Qd);
      var Sd = A({}, Ad, { pointerId: 0, width: 0, height: 0, pressure: 0, tangentialPressure: 0, tiltX: 0, tiltY: 0, twist: 0, pointerType: 0, isPrimary: 0 });
      var Td = rd(Sd);
      var Ud = A({}, ud, { touches: 0, targetTouches: 0, changedTouches: 0, altKey: 0, metaKey: 0, ctrlKey: 0, shiftKey: 0, getModifierState: zd });
      var Vd = rd(Ud);
      var Wd = A({}, sd, { propertyName: 0, elapsedTime: 0, pseudoElement: 0 });
      var Xd = rd(Wd);
      var Yd = A({}, Ad, {
        deltaX: /* @__PURE__ */ __name(function(a) {
          return "deltaX" in a ? a.deltaX : "wheelDeltaX" in a ? -a.wheelDeltaX : 0;
        }, "deltaX"),
        deltaY: /* @__PURE__ */ __name(function(a) {
          return "deltaY" in a ? a.deltaY : "wheelDeltaY" in a ? -a.wheelDeltaY : "wheelDelta" in a ? -a.wheelDelta : 0;
        }, "deltaY"),
        deltaZ: 0,
        deltaMode: 0
      });
      var Zd = rd(Yd);
      var $d = [9, 13, 27, 32];
      var ae = ia && "CompositionEvent" in window;
      var be = null;
      ia && "documentMode" in document && (be = document.documentMode);
      var ce = ia && "TextEvent" in window && !be;
      var de = ia && (!ae || be && 8 < be && 11 >= be);
      var ee = String.fromCharCode(32);
      var fe = false;
      function ge(a, b) {
        switch (a) {
          case "keyup":
            return -1 !== $d.indexOf(b.keyCode);
          case "keydown":
            return 229 !== b.keyCode;
          case "keypress":
          case "mousedown":
          case "focusout":
            return true;
          default:
            return false;
        }
      }
      __name(ge, "ge");
      function he(a) {
        a = a.detail;
        return "object" === typeof a && "data" in a ? a.data : null;
      }
      __name(he, "he");
      var ie = false;
      function je(a, b) {
        switch (a) {
          case "compositionend":
            return he(b);
          case "keypress":
            if (32 !== b.which) return null;
            fe = true;
            return ee;
          case "textInput":
            return a = b.data, a === ee && fe ? null : a;
          default:
            return null;
        }
      }
      __name(je, "je");
      function ke(a, b) {
        if (ie) return "compositionend" === a || !ae && ge(a, b) ? (a = nd(), md = ld = kd = null, ie = false, a) : null;
        switch (a) {
          case "paste":
            return null;
          case "keypress":
            if (!(b.ctrlKey || b.altKey || b.metaKey) || b.ctrlKey && b.altKey) {
              if (b.char && 1 < b.char.length) return b.char;
              if (b.which) return String.fromCharCode(b.which);
            }
            return null;
          case "compositionend":
            return de && "ko" !== b.locale ? null : b.data;
          default:
            return null;
        }
      }
      __name(ke, "ke");
      var le = { color: true, date: true, datetime: true, "datetime-local": true, email: true, month: true, number: true, password: true, range: true, search: true, tel: true, text: true, time: true, url: true, week: true };
      function me(a) {
        var b = a && a.nodeName && a.nodeName.toLowerCase();
        return "input" === b ? !!le[a.type] : "textarea" === b ? true : false;
      }
      __name(me, "me");
      function ne(a, b, c, d) {
        Eb(d);
        b = oe(b, "onChange");
        0 < b.length && (c = new td("onChange", "change", null, c, d), a.push({ event: c, listeners: b }));
      }
      __name(ne, "ne");
      var pe = null;
      var qe = null;
      function re(a) {
        se(a, 0);
      }
      __name(re, "re");
      function te(a) {
        var b = ue(a);
        if (Wa(b)) return a;
      }
      __name(te, "te");
      function ve(a, b) {
        if ("change" === a) return b;
      }
      __name(ve, "ve");
      var we = false;
      if (ia) {
        if (ia) {
          ye = "oninput" in document;
          if (!ye) {
            ze = document.createElement("div");
            ze.setAttribute("oninput", "return;");
            ye = "function" === typeof ze.oninput;
          }
          xe = ye;
        } else xe = false;
        we = xe && (!document.documentMode || 9 < document.documentMode);
      }
      var xe;
      var ye;
      var ze;
      function Ae() {
        pe && (pe.detachEvent("onpropertychange", Be), qe = pe = null);
      }
      __name(Ae, "Ae");
      function Be(a) {
        if ("value" === a.propertyName && te(qe)) {
          var b = [];
          ne(b, qe, a, xb(a));
          Jb(re, b);
        }
      }
      __name(Be, "Be");
      function Ce(a, b, c) {
        "focusin" === a ? (Ae(), pe = b, qe = c, pe.attachEvent("onpropertychange", Be)) : "focusout" === a && Ae();
      }
      __name(Ce, "Ce");
      function De(a) {
        if ("selectionchange" === a || "keyup" === a || "keydown" === a) return te(qe);
      }
      __name(De, "De");
      function Ee(a, b) {
        if ("click" === a) return te(b);
      }
      __name(Ee, "Ee");
      function Fe(a, b) {
        if ("input" === a || "change" === a) return te(b);
      }
      __name(Fe, "Fe");
      function Ge(a, b) {
        return a === b && (0 !== a || 1 / a === 1 / b) || a !== a && b !== b;
      }
      __name(Ge, "Ge");
      var He = "function" === typeof Object.is ? Object.is : Ge;
      function Ie(a, b) {
        if (He(a, b)) return true;
        if ("object" !== typeof a || null === a || "object" !== typeof b || null === b) return false;
        var c = Object.keys(a), d = Object.keys(b);
        if (c.length !== d.length) return false;
        for (d = 0; d < c.length; d++) {
          var e = c[d];
          if (!ja.call(b, e) || !He(a[e], b[e])) return false;
        }
        return true;
      }
      __name(Ie, "Ie");
      function Je(a) {
        for (; a && a.firstChild; ) a = a.firstChild;
        return a;
      }
      __name(Je, "Je");
      function Ke(a, b) {
        var c = Je(a);
        a = 0;
        for (var d; c; ) {
          if (3 === c.nodeType) {
            d = a + c.textContent.length;
            if (a <= b && d >= b) return { node: c, offset: b - a };
            a = d;
          }
          a: {
            for (; c; ) {
              if (c.nextSibling) {
                c = c.nextSibling;
                break a;
              }
              c = c.parentNode;
            }
            c = void 0;
          }
          c = Je(c);
        }
      }
      __name(Ke, "Ke");
      function Le(a, b) {
        return a && b ? a === b ? true : a && 3 === a.nodeType ? false : b && 3 === b.nodeType ? Le(a, b.parentNode) : "contains" in a ? a.contains(b) : a.compareDocumentPosition ? !!(a.compareDocumentPosition(b) & 16) : false : false;
      }
      __name(Le, "Le");
      function Me() {
        for (var a = window, b = Xa(); b instanceof a.HTMLIFrameElement; ) {
          try {
            var c = "string" === typeof b.contentWindow.location.href;
          } catch (d) {
            c = false;
          }
          if (c) a = b.contentWindow;
          else break;
          b = Xa(a.document);
        }
        return b;
      }
      __name(Me, "Me");
      function Ne(a) {
        var b = a && a.nodeName && a.nodeName.toLowerCase();
        return b && ("input" === b && ("text" === a.type || "search" === a.type || "tel" === a.type || "url" === a.type || "password" === a.type) || "textarea" === b || "true" === a.contentEditable);
      }
      __name(Ne, "Ne");
      function Oe(a) {
        var b = Me(), c = a.focusedElem, d = a.selectionRange;
        if (b !== c && c && c.ownerDocument && Le(c.ownerDocument.documentElement, c)) {
          if (null !== d && Ne(c)) {
            if (b = d.start, a = d.end, void 0 === a && (a = b), "selectionStart" in c) c.selectionStart = b, c.selectionEnd = Math.min(a, c.value.length);
            else if (a = (b = c.ownerDocument || document) && b.defaultView || window, a.getSelection) {
              a = a.getSelection();
              var e = c.textContent.length, f = Math.min(d.start, e);
              d = void 0 === d.end ? f : Math.min(d.end, e);
              !a.extend && f > d && (e = d, d = f, f = e);
              e = Ke(c, f);
              var g = Ke(
                c,
                d
              );
              e && g && (1 !== a.rangeCount || a.anchorNode !== e.node || a.anchorOffset !== e.offset || a.focusNode !== g.node || a.focusOffset !== g.offset) && (b = b.createRange(), b.setStart(e.node, e.offset), a.removeAllRanges(), f > d ? (a.addRange(b), a.extend(g.node, g.offset)) : (b.setEnd(g.node, g.offset), a.addRange(b)));
            }
          }
          b = [];
          for (a = c; a = a.parentNode; ) 1 === a.nodeType && b.push({ element: a, left: a.scrollLeft, top: a.scrollTop });
          "function" === typeof c.focus && c.focus();
          for (c = 0; c < b.length; c++) a = b[c], a.element.scrollLeft = a.left, a.element.scrollTop = a.top;
        }
      }
      __name(Oe, "Oe");
      var Pe = ia && "documentMode" in document && 11 >= document.documentMode;
      var Qe = null;
      var Re = null;
      var Se = null;
      var Te = false;
      function Ue(a, b, c) {
        var d = c.window === c ? c.document : 9 === c.nodeType ? c : c.ownerDocument;
        Te || null == Qe || Qe !== Xa(d) || (d = Qe, "selectionStart" in d && Ne(d) ? d = { start: d.selectionStart, end: d.selectionEnd } : (d = (d.ownerDocument && d.ownerDocument.defaultView || window).getSelection(), d = { anchorNode: d.anchorNode, anchorOffset: d.anchorOffset, focusNode: d.focusNode, focusOffset: d.focusOffset }), Se && Ie(Se, d) || (Se = d, d = oe(Re, "onSelect"), 0 < d.length && (b = new td("onSelect", "select", null, b, c), a.push({ event: b, listeners: d }), b.target = Qe)));
      }
      __name(Ue, "Ue");
      function Ve(a, b) {
        var c = {};
        c[a.toLowerCase()] = b.toLowerCase();
        c["Webkit" + a] = "webkit" + b;
        c["Moz" + a] = "moz" + b;
        return c;
      }
      __name(Ve, "Ve");
      var We = { animationend: Ve("Animation", "AnimationEnd"), animationiteration: Ve("Animation", "AnimationIteration"), animationstart: Ve("Animation", "AnimationStart"), transitionend: Ve("Transition", "TransitionEnd") };
      var Xe = {};
      var Ye = {};
      ia && (Ye = document.createElement("div").style, "AnimationEvent" in window || (delete We.animationend.animation, delete We.animationiteration.animation, delete We.animationstart.animation), "TransitionEvent" in window || delete We.transitionend.transition);
      function Ze(a) {
        if (Xe[a]) return Xe[a];
        if (!We[a]) return a;
        var b = We[a], c;
        for (c in b) if (b.hasOwnProperty(c) && c in Ye) return Xe[a] = b[c];
        return a;
      }
      __name(Ze, "Ze");
      var $e = Ze("animationend");
      var af = Ze("animationiteration");
      var bf = Ze("animationstart");
      var cf = Ze("transitionend");
      var df = /* @__PURE__ */ new Map();
      var ef = "abort auxClick cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");
      function ff(a, b) {
        df.set(a, b);
        fa(b, [a]);
      }
      __name(ff, "ff");
      for (gf = 0; gf < ef.length; gf++) {
        hf = ef[gf], jf = hf.toLowerCase(), kf = hf[0].toUpperCase() + hf.slice(1);
        ff(jf, "on" + kf);
      }
      var hf;
      var jf;
      var kf;
      var gf;
      ff($e, "onAnimationEnd");
      ff(af, "onAnimationIteration");
      ff(bf, "onAnimationStart");
      ff("dblclick", "onDoubleClick");
      ff("focusin", "onFocus");
      ff("focusout", "onBlur");
      ff(cf, "onTransitionEnd");
      ha("onMouseEnter", ["mouseout", "mouseover"]);
      ha("onMouseLeave", ["mouseout", "mouseover"]);
      ha("onPointerEnter", ["pointerout", "pointerover"]);
      ha("onPointerLeave", ["pointerout", "pointerover"]);
      fa("onChange", "change click focusin focusout input keydown keyup selectionchange".split(" "));
      fa("onSelect", "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" "));
      fa("onBeforeInput", ["compositionend", "keypress", "textInput", "paste"]);
      fa("onCompositionEnd", "compositionend focusout keydown keypress keyup mousedown".split(" "));
      fa("onCompositionStart", "compositionstart focusout keydown keypress keyup mousedown".split(" "));
      fa("onCompositionUpdate", "compositionupdate focusout keydown keypress keyup mousedown".split(" "));
      var lf = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" ");
      var mf = new Set("cancel close invalid load scroll toggle".split(" ").concat(lf));
      function nf(a, b, c) {
        var d = a.type || "unknown-event";
        a.currentTarget = c;
        Ub(d, b, void 0, a);
        a.currentTarget = null;
      }
      __name(nf, "nf");
      function se(a, b) {
        b = 0 !== (b & 4);
        for (var c = 0; c < a.length; c++) {
          var d = a[c], e = d.event;
          d = d.listeners;
          a: {
            var f = void 0;
            if (b) for (var g = d.length - 1; 0 <= g; g--) {
              var h = d[g], k = h.instance, l = h.currentTarget;
              h = h.listener;
              if (k !== f && e.isPropagationStopped()) break a;
              nf(e, h, l);
              f = k;
            }
            else for (g = 0; g < d.length; g++) {
              h = d[g];
              k = h.instance;
              l = h.currentTarget;
              h = h.listener;
              if (k !== f && e.isPropagationStopped()) break a;
              nf(e, h, l);
              f = k;
            }
          }
        }
        if (Qb) throw a = Rb, Qb = false, Rb = null, a;
      }
      __name(se, "se");
      function D(a, b) {
        var c = b[of];
        void 0 === c && (c = b[of] = /* @__PURE__ */ new Set());
        var d = a + "__bubble";
        c.has(d) || (pf(b, a, 2, false), c.add(d));
      }
      __name(D, "D");
      function qf(a, b, c) {
        var d = 0;
        b && (d |= 4);
        pf(c, a, d, b);
      }
      __name(qf, "qf");
      var rf = "_reactListening" + Math.random().toString(36).slice(2);
      function sf(a) {
        if (!a[rf]) {
          a[rf] = true;
          da.forEach(function(b2) {
            "selectionchange" !== b2 && (mf.has(b2) || qf(b2, false, a), qf(b2, true, a));
          });
          var b = 9 === a.nodeType ? a : a.ownerDocument;
          null === b || b[rf] || (b[rf] = true, qf("selectionchange", false, b));
        }
      }
      __name(sf, "sf");
      function pf(a, b, c, d) {
        switch (jd(b)) {
          case 1:
            var e = ed;
            break;
          case 4:
            e = gd;
            break;
          default:
            e = fd;
        }
        c = e.bind(null, b, c, a);
        e = void 0;
        !Lb || "touchstart" !== b && "touchmove" !== b && "wheel" !== b || (e = true);
        d ? void 0 !== e ? a.addEventListener(b, c, { capture: true, passive: e }) : a.addEventListener(b, c, true) : void 0 !== e ? a.addEventListener(b, c, { passive: e }) : a.addEventListener(b, c, false);
      }
      __name(pf, "pf");
      function hd(a, b, c, d, e) {
        var f = d;
        if (0 === (b & 1) && 0 === (b & 2) && null !== d) a: for (; ; ) {
          if (null === d) return;
          var g = d.tag;
          if (3 === g || 4 === g) {
            var h = d.stateNode.containerInfo;
            if (h === e || 8 === h.nodeType && h.parentNode === e) break;
            if (4 === g) for (g = d.return; null !== g; ) {
              var k = g.tag;
              if (3 === k || 4 === k) {
                if (k = g.stateNode.containerInfo, k === e || 8 === k.nodeType && k.parentNode === e) return;
              }
              g = g.return;
            }
            for (; null !== h; ) {
              g = Wc(h);
              if (null === g) return;
              k = g.tag;
              if (5 === k || 6 === k) {
                d = f = g;
                continue a;
              }
              h = h.parentNode;
            }
          }
          d = d.return;
        }
        Jb(function() {
          var d2 = f, e2 = xb(c), g2 = [];
          a: {
            var h2 = df.get(a);
            if (void 0 !== h2) {
              var k2 = td, n = a;
              switch (a) {
                case "keypress":
                  if (0 === od(c)) break a;
                case "keydown":
                case "keyup":
                  k2 = Rd;
                  break;
                case "focusin":
                  n = "focus";
                  k2 = Fd;
                  break;
                case "focusout":
                  n = "blur";
                  k2 = Fd;
                  break;
                case "beforeblur":
                case "afterblur":
                  k2 = Fd;
                  break;
                case "click":
                  if (2 === c.button) break a;
                case "auxclick":
                case "dblclick":
                case "mousedown":
                case "mousemove":
                case "mouseup":
                case "mouseout":
                case "mouseover":
                case "contextmenu":
                  k2 = Bd;
                  break;
                case "drag":
                case "dragend":
                case "dragenter":
                case "dragexit":
                case "dragleave":
                case "dragover":
                case "dragstart":
                case "drop":
                  k2 = Dd;
                  break;
                case "touchcancel":
                case "touchend":
                case "touchmove":
                case "touchstart":
                  k2 = Vd;
                  break;
                case $e:
                case af:
                case bf:
                  k2 = Hd;
                  break;
                case cf:
                  k2 = Xd;
                  break;
                case "scroll":
                  k2 = vd;
                  break;
                case "wheel":
                  k2 = Zd;
                  break;
                case "copy":
                case "cut":
                case "paste":
                  k2 = Jd;
                  break;
                case "gotpointercapture":
                case "lostpointercapture":
                case "pointercancel":
                case "pointerdown":
                case "pointermove":
                case "pointerout":
                case "pointerover":
                case "pointerup":
                  k2 = Td;
              }
              var t = 0 !== (b & 4), J = !t && "scroll" === a, x = t ? null !== h2 ? h2 + "Capture" : null : h2;
              t = [];
              for (var w = d2, u; null !== w; ) {
                u = w;
                var F = u.stateNode;
                5 === u.tag && null !== F && (u = F, null !== x && (F = Kb(w, x), null != F && t.push(tf(w, F, u))));
                if (J) break;
                w = w.return;
              }
              0 < t.length && (h2 = new k2(h2, n, null, c, e2), g2.push({ event: h2, listeners: t }));
            }
          }
          if (0 === (b & 7)) {
            a: {
              h2 = "mouseover" === a || "pointerover" === a;
              k2 = "mouseout" === a || "pointerout" === a;
              if (h2 && c !== wb && (n = c.relatedTarget || c.fromElement) && (Wc(n) || n[uf])) break a;
              if (k2 || h2) {
                h2 = e2.window === e2 ? e2 : (h2 = e2.ownerDocument) ? h2.defaultView || h2.parentWindow : window;
                if (k2) {
                  if (n = c.relatedTarget || c.toElement, k2 = d2, n = n ? Wc(n) : null, null !== n && (J = Vb(n), n !== J || 5 !== n.tag && 6 !== n.tag)) n = null;
                } else k2 = null, n = d2;
                if (k2 !== n) {
                  t = Bd;
                  F = "onMouseLeave";
                  x = "onMouseEnter";
                  w = "mouse";
                  if ("pointerout" === a || "pointerover" === a) t = Td, F = "onPointerLeave", x = "onPointerEnter", w = "pointer";
                  J = null == k2 ? h2 : ue(k2);
                  u = null == n ? h2 : ue(n);
                  h2 = new t(F, w + "leave", k2, c, e2);
                  h2.target = J;
                  h2.relatedTarget = u;
                  F = null;
                  Wc(e2) === d2 && (t = new t(x, w + "enter", n, c, e2), t.target = u, t.relatedTarget = J, F = t);
                  J = F;
                  if (k2 && n) b: {
                    t = k2;
                    x = n;
                    w = 0;
                    for (u = t; u; u = vf(u)) w++;
                    u = 0;
                    for (F = x; F; F = vf(F)) u++;
                    for (; 0 < w - u; ) t = vf(t), w--;
                    for (; 0 < u - w; ) x = vf(x), u--;
                    for (; w--; ) {
                      if (t === x || null !== x && t === x.alternate) break b;
                      t = vf(t);
                      x = vf(x);
                    }
                    t = null;
                  }
                  else t = null;
                  null !== k2 && wf(g2, h2, k2, t, false);
                  null !== n && null !== J && wf(g2, J, n, t, true);
                }
              }
            }
            a: {
              h2 = d2 ? ue(d2) : window;
              k2 = h2.nodeName && h2.nodeName.toLowerCase();
              if ("select" === k2 || "input" === k2 && "file" === h2.type) var na = ve;
              else if (me(h2)) if (we) na = Fe;
              else {
                na = De;
                var xa = Ce;
              }
              else (k2 = h2.nodeName) && "input" === k2.toLowerCase() && ("checkbox" === h2.type || "radio" === h2.type) && (na = Ee);
              if (na && (na = na(a, d2))) {
                ne(g2, na, c, e2);
                break a;
              }
              xa && xa(a, h2, d2);
              "focusout" === a && (xa = h2._wrapperState) && xa.controlled && "number" === h2.type && cb(h2, "number", h2.value);
            }
            xa = d2 ? ue(d2) : window;
            switch (a) {
              case "focusin":
                if (me(xa) || "true" === xa.contentEditable) Qe = xa, Re = d2, Se = null;
                break;
              case "focusout":
                Se = Re = Qe = null;
                break;
              case "mousedown":
                Te = true;
                break;
              case "contextmenu":
              case "mouseup":
              case "dragend":
                Te = false;
                Ue(g2, c, e2);
                break;
              case "selectionchange":
                if (Pe) break;
              case "keydown":
              case "keyup":
                Ue(g2, c, e2);
            }
            var $a;
            if (ae) b: {
              switch (a) {
                case "compositionstart":
                  var ba = "onCompositionStart";
                  break b;
                case "compositionend":
                  ba = "onCompositionEnd";
                  break b;
                case "compositionupdate":
                  ba = "onCompositionUpdate";
                  break b;
              }
              ba = void 0;
            }
            else ie ? ge(a, c) && (ba = "onCompositionEnd") : "keydown" === a && 229 === c.keyCode && (ba = "onCompositionStart");
            ba && (de && "ko" !== c.locale && (ie || "onCompositionStart" !== ba ? "onCompositionEnd" === ba && ie && ($a = nd()) : (kd = e2, ld = "value" in kd ? kd.value : kd.textContent, ie = true)), xa = oe(d2, ba), 0 < xa.length && (ba = new Ld(ba, a, null, c, e2), g2.push({ event: ba, listeners: xa }), $a ? ba.data = $a : ($a = he(c), null !== $a && (ba.data = $a))));
            if ($a = ce ? je(a, c) : ke(a, c)) d2 = oe(d2, "onBeforeInput"), 0 < d2.length && (e2 = new Ld("onBeforeInput", "beforeinput", null, c, e2), g2.push({ event: e2, listeners: d2 }), e2.data = $a);
          }
          se(g2, b);
        });
      }
      __name(hd, "hd");
      function tf(a, b, c) {
        return { instance: a, listener: b, currentTarget: c };
      }
      __name(tf, "tf");
      function oe(a, b) {
        for (var c = b + "Capture", d = []; null !== a; ) {
          var e = a, f = e.stateNode;
          5 === e.tag && null !== f && (e = f, f = Kb(a, c), null != f && d.unshift(tf(a, f, e)), f = Kb(a, b), null != f && d.push(tf(a, f, e)));
          a = a.return;
        }
        return d;
      }
      __name(oe, "oe");
      function vf(a) {
        if (null === a) return null;
        do
          a = a.return;
        while (a && 5 !== a.tag);
        return a ? a : null;
      }
      __name(vf, "vf");
      function wf(a, b, c, d, e) {
        for (var f = b._reactName, g = []; null !== c && c !== d; ) {
          var h = c, k = h.alternate, l = h.stateNode;
          if (null !== k && k === d) break;
          5 === h.tag && null !== l && (h = l, e ? (k = Kb(c, f), null != k && g.unshift(tf(c, k, h))) : e || (k = Kb(c, f), null != k && g.push(tf(c, k, h))));
          c = c.return;
        }
        0 !== g.length && a.push({ event: b, listeners: g });
      }
      __name(wf, "wf");
      var xf = /\r\n?/g;
      var yf = /\u0000|\uFFFD/g;
      function zf(a) {
        return ("string" === typeof a ? a : "" + a).replace(xf, "\n").replace(yf, "");
      }
      __name(zf, "zf");
      function Af(a, b, c) {
        b = zf(b);
        if (zf(a) !== b && c) throw Error(p(425));
      }
      __name(Af, "Af");
      function Bf() {
      }
      __name(Bf, "Bf");
      var Cf = null;
      var Df = null;
      function Ef(a, b) {
        return "textarea" === a || "noscript" === a || "string" === typeof b.children || "number" === typeof b.children || "object" === typeof b.dangerouslySetInnerHTML && null !== b.dangerouslySetInnerHTML && null != b.dangerouslySetInnerHTML.__html;
      }
      __name(Ef, "Ef");
      var Ff = "function" === typeof setTimeout ? setTimeout : void 0;
      var Gf = "function" === typeof clearTimeout ? clearTimeout : void 0;
      var Hf = "function" === typeof Promise ? Promise : void 0;
      var Jf = "function" === typeof queueMicrotask ? queueMicrotask : "undefined" !== typeof Hf ? function(a) {
        return Hf.resolve(null).then(a).catch(If);
      } : Ff;
      function If(a) {
        setTimeout(function() {
          throw a;
        });
      }
      __name(If, "If");
      function Kf(a, b) {
        var c = b, d = 0;
        do {
          var e = c.nextSibling;
          a.removeChild(c);
          if (e && 8 === e.nodeType) if (c = e.data, "/$" === c) {
            if (0 === d) {
              a.removeChild(e);
              bd(b);
              return;
            }
            d--;
          } else "$" !== c && "$?" !== c && "$!" !== c || d++;
          c = e;
        } while (c);
        bd(b);
      }
      __name(Kf, "Kf");
      function Lf(a) {
        for (; null != a; a = a.nextSibling) {
          var b = a.nodeType;
          if (1 === b || 3 === b) break;
          if (8 === b) {
            b = a.data;
            if ("$" === b || "$!" === b || "$?" === b) break;
            if ("/$" === b) return null;
          }
        }
        return a;
      }
      __name(Lf, "Lf");
      function Mf(a) {
        a = a.previousSibling;
        for (var b = 0; a; ) {
          if (8 === a.nodeType) {
            var c = a.data;
            if ("$" === c || "$!" === c || "$?" === c) {
              if (0 === b) return a;
              b--;
            } else "/$" === c && b++;
          }
          a = a.previousSibling;
        }
        return null;
      }
      __name(Mf, "Mf");
      var Nf = Math.random().toString(36).slice(2);
      var Of = "__reactFiber$" + Nf;
      var Pf = "__reactProps$" + Nf;
      var uf = "__reactContainer$" + Nf;
      var of = "__reactEvents$" + Nf;
      var Qf = "__reactListeners$" + Nf;
      var Rf = "__reactHandles$" + Nf;
      function Wc(a) {
        var b = a[Of];
        if (b) return b;
        for (var c = a.parentNode; c; ) {
          if (b = c[uf] || c[Of]) {
            c = b.alternate;
            if (null !== b.child || null !== c && null !== c.child) for (a = Mf(a); null !== a; ) {
              if (c = a[Of]) return c;
              a = Mf(a);
            }
            return b;
          }
          a = c;
          c = a.parentNode;
        }
        return null;
      }
      __name(Wc, "Wc");
      function Cb(a) {
        a = a[Of] || a[uf];
        return !a || 5 !== a.tag && 6 !== a.tag && 13 !== a.tag && 3 !== a.tag ? null : a;
      }
      __name(Cb, "Cb");
      function ue(a) {
        if (5 === a.tag || 6 === a.tag) return a.stateNode;
        throw Error(p(33));
      }
      __name(ue, "ue");
      function Db(a) {
        return a[Pf] || null;
      }
      __name(Db, "Db");
      var Sf = [];
      var Tf = -1;
      function Uf(a) {
        return { current: a };
      }
      __name(Uf, "Uf");
      function E(a) {
        0 > Tf || (a.current = Sf[Tf], Sf[Tf] = null, Tf--);
      }
      __name(E, "E");
      function G(a, b) {
        Tf++;
        Sf[Tf] = a.current;
        a.current = b;
      }
      __name(G, "G");
      var Vf = {};
      var H = Uf(Vf);
      var Wf = Uf(false);
      var Xf = Vf;
      function Yf(a, b) {
        var c = a.type.contextTypes;
        if (!c) return Vf;
        var d = a.stateNode;
        if (d && d.__reactInternalMemoizedUnmaskedChildContext === b) return d.__reactInternalMemoizedMaskedChildContext;
        var e = {}, f;
        for (f in c) e[f] = b[f];
        d && (a = a.stateNode, a.__reactInternalMemoizedUnmaskedChildContext = b, a.__reactInternalMemoizedMaskedChildContext = e);
        return e;
      }
      __name(Yf, "Yf");
      function Zf(a) {
        a = a.childContextTypes;
        return null !== a && void 0 !== a;
      }
      __name(Zf, "Zf");
      function $f() {
        E(Wf);
        E(H);
      }
      __name($f, "$f");
      function ag(a, b, c) {
        if (H.current !== Vf) throw Error(p(168));
        G(H, b);
        G(Wf, c);
      }
      __name(ag, "ag");
      function bg(a, b, c) {
        var d = a.stateNode;
        b = b.childContextTypes;
        if ("function" !== typeof d.getChildContext) return c;
        d = d.getChildContext();
        for (var e in d) if (!(e in b)) throw Error(p(108, Ra(a) || "Unknown", e));
        return A({}, c, d);
      }
      __name(bg, "bg");
      function cg(a) {
        a = (a = a.stateNode) && a.__reactInternalMemoizedMergedChildContext || Vf;
        Xf = H.current;
        G(H, a);
        G(Wf, Wf.current);
        return true;
      }
      __name(cg, "cg");
      function dg(a, b, c) {
        var d = a.stateNode;
        if (!d) throw Error(p(169));
        c ? (a = bg(a, b, Xf), d.__reactInternalMemoizedMergedChildContext = a, E(Wf), E(H), G(H, a)) : E(Wf);
        G(Wf, c);
      }
      __name(dg, "dg");
      var eg = null;
      var fg = false;
      var gg = false;
      function hg(a) {
        null === eg ? eg = [a] : eg.push(a);
      }
      __name(hg, "hg");
      function ig(a) {
        fg = true;
        hg(a);
      }
      __name(ig, "ig");
      function jg() {
        if (!gg && null !== eg) {
          gg = true;
          var a = 0, b = C;
          try {
            var c = eg;
            for (C = 1; a < c.length; a++) {
              var d = c[a];
              do
                d = d(true);
              while (null !== d);
            }
            eg = null;
            fg = false;
          } catch (e) {
            throw null !== eg && (eg = eg.slice(a + 1)), ac(fc, jg), e;
          } finally {
            C = b, gg = false;
          }
        }
        return null;
      }
      __name(jg, "jg");
      var kg = [];
      var lg = 0;
      var mg = null;
      var ng = 0;
      var og = [];
      var pg = 0;
      var qg = null;
      var rg = 1;
      var sg = "";
      function tg(a, b) {
        kg[lg++] = ng;
        kg[lg++] = mg;
        mg = a;
        ng = b;
      }
      __name(tg, "tg");
      function ug(a, b, c) {
        og[pg++] = rg;
        og[pg++] = sg;
        og[pg++] = qg;
        qg = a;
        var d = rg;
        a = sg;
        var e = 32 - oc(d) - 1;
        d &= ~(1 << e);
        c += 1;
        var f = 32 - oc(b) + e;
        if (30 < f) {
          var g = e - e % 5;
          f = (d & (1 << g) - 1).toString(32);
          d >>= g;
          e -= g;
          rg = 1 << 32 - oc(b) + e | c << e | d;
          sg = f + a;
        } else rg = 1 << f | c << e | d, sg = a;
      }
      __name(ug, "ug");
      function vg(a) {
        null !== a.return && (tg(a, 1), ug(a, 1, 0));
      }
      __name(vg, "vg");
      function wg(a) {
        for (; a === mg; ) mg = kg[--lg], kg[lg] = null, ng = kg[--lg], kg[lg] = null;
        for (; a === qg; ) qg = og[--pg], og[pg] = null, sg = og[--pg], og[pg] = null, rg = og[--pg], og[pg] = null;
      }
      __name(wg, "wg");
      var xg = null;
      var yg = null;
      var I = false;
      var zg = null;
      function Ag(a, b) {
        var c = Bg(5, null, null, 0);
        c.elementType = "DELETED";
        c.stateNode = b;
        c.return = a;
        b = a.deletions;
        null === b ? (a.deletions = [c], a.flags |= 16) : b.push(c);
      }
      __name(Ag, "Ag");
      function Cg(a, b) {
        switch (a.tag) {
          case 5:
            var c = a.type;
            b = 1 !== b.nodeType || c.toLowerCase() !== b.nodeName.toLowerCase() ? null : b;
            return null !== b ? (a.stateNode = b, xg = a, yg = Lf(b.firstChild), true) : false;
          case 6:
            return b = "" === a.pendingProps || 3 !== b.nodeType ? null : b, null !== b ? (a.stateNode = b, xg = a, yg = null, true) : false;
          case 13:
            return b = 8 !== b.nodeType ? null : b, null !== b ? (c = null !== qg ? { id: rg, overflow: sg } : null, a.memoizedState = { dehydrated: b, treeContext: c, retryLane: 1073741824 }, c = Bg(18, null, null, 0), c.stateNode = b, c.return = a, a.child = c, xg = a, yg = null, true) : false;
          default:
            return false;
        }
      }
      __name(Cg, "Cg");
      function Dg(a) {
        return 0 !== (a.mode & 1) && 0 === (a.flags & 128);
      }
      __name(Dg, "Dg");
      function Eg(a) {
        if (I) {
          var b = yg;
          if (b) {
            var c = b;
            if (!Cg(a, b)) {
              if (Dg(a)) throw Error(p(418));
              b = Lf(c.nextSibling);
              var d = xg;
              b && Cg(a, b) ? Ag(d, c) : (a.flags = a.flags & -4097 | 2, I = false, xg = a);
            }
          } else {
            if (Dg(a)) throw Error(p(418));
            a.flags = a.flags & -4097 | 2;
            I = false;
            xg = a;
          }
        }
      }
      __name(Eg, "Eg");
      function Fg(a) {
        for (a = a.return; null !== a && 5 !== a.tag && 3 !== a.tag && 13 !== a.tag; ) a = a.return;
        xg = a;
      }
      __name(Fg, "Fg");
      function Gg(a) {
        if (a !== xg) return false;
        if (!I) return Fg(a), I = true, false;
        var b;
        (b = 3 !== a.tag) && !(b = 5 !== a.tag) && (b = a.type, b = "head" !== b && "body" !== b && !Ef(a.type, a.memoizedProps));
        if (b && (b = yg)) {
          if (Dg(a)) throw Hg(), Error(p(418));
          for (; b; ) Ag(a, b), b = Lf(b.nextSibling);
        }
        Fg(a);
        if (13 === a.tag) {
          a = a.memoizedState;
          a = null !== a ? a.dehydrated : null;
          if (!a) throw Error(p(317));
          a: {
            a = a.nextSibling;
            for (b = 0; a; ) {
              if (8 === a.nodeType) {
                var c = a.data;
                if ("/$" === c) {
                  if (0 === b) {
                    yg = Lf(a.nextSibling);
                    break a;
                  }
                  b--;
                } else "$" !== c && "$!" !== c && "$?" !== c || b++;
              }
              a = a.nextSibling;
            }
            yg = null;
          }
        } else yg = xg ? Lf(a.stateNode.nextSibling) : null;
        return true;
      }
      __name(Gg, "Gg");
      function Hg() {
        for (var a = yg; a; ) a = Lf(a.nextSibling);
      }
      __name(Hg, "Hg");
      function Ig() {
        yg = xg = null;
        I = false;
      }
      __name(Ig, "Ig");
      function Jg(a) {
        null === zg ? zg = [a] : zg.push(a);
      }
      __name(Jg, "Jg");
      var Kg = ua.ReactCurrentBatchConfig;
      function Lg(a, b, c) {
        a = c.ref;
        if (null !== a && "function" !== typeof a && "object" !== typeof a) {
          if (c._owner) {
            c = c._owner;
            if (c) {
              if (1 !== c.tag) throw Error(p(309));
              var d = c.stateNode;
            }
            if (!d) throw Error(p(147, a));
            var e = d, f = "" + a;
            if (null !== b && null !== b.ref && "function" === typeof b.ref && b.ref._stringRef === f) return b.ref;
            b = /* @__PURE__ */ __name(function(a2) {
              var b2 = e.refs;
              null === a2 ? delete b2[f] : b2[f] = a2;
            }, "b");
            b._stringRef = f;
            return b;
          }
          if ("string" !== typeof a) throw Error(p(284));
          if (!c._owner) throw Error(p(290, a));
        }
        return a;
      }
      __name(Lg, "Lg");
      function Mg(a, b) {
        a = Object.prototype.toString.call(b);
        throw Error(p(31, "[object Object]" === a ? "object with keys {" + Object.keys(b).join(", ") + "}" : a));
      }
      __name(Mg, "Mg");
      function Ng(a) {
        var b = a._init;
        return b(a._payload);
      }
      __name(Ng, "Ng");
      function Og(a) {
        function b(b2, c2) {
          if (a) {
            var d2 = b2.deletions;
            null === d2 ? (b2.deletions = [c2], b2.flags |= 16) : d2.push(c2);
          }
        }
        __name(b, "b");
        function c(c2, d2) {
          if (!a) return null;
          for (; null !== d2; ) b(c2, d2), d2 = d2.sibling;
          return null;
        }
        __name(c, "c");
        function d(a2, b2) {
          for (a2 = /* @__PURE__ */ new Map(); null !== b2; ) null !== b2.key ? a2.set(b2.key, b2) : a2.set(b2.index, b2), b2 = b2.sibling;
          return a2;
        }
        __name(d, "d");
        function e(a2, b2) {
          a2 = Pg(a2, b2);
          a2.index = 0;
          a2.sibling = null;
          return a2;
        }
        __name(e, "e");
        function f(b2, c2, d2) {
          b2.index = d2;
          if (!a) return b2.flags |= 1048576, c2;
          d2 = b2.alternate;
          if (null !== d2) return d2 = d2.index, d2 < c2 ? (b2.flags |= 2, c2) : d2;
          b2.flags |= 2;
          return c2;
        }
        __name(f, "f");
        function g(b2) {
          a && null === b2.alternate && (b2.flags |= 2);
          return b2;
        }
        __name(g, "g");
        function h(a2, b2, c2, d2) {
          if (null === b2 || 6 !== b2.tag) return b2 = Qg(c2, a2.mode, d2), b2.return = a2, b2;
          b2 = e(b2, c2);
          b2.return = a2;
          return b2;
        }
        __name(h, "h");
        function k(a2, b2, c2, d2) {
          var f2 = c2.type;
          if (f2 === ya) return m(a2, b2, c2.props.children, d2, c2.key);
          if (null !== b2 && (b2.elementType === f2 || "object" === typeof f2 && null !== f2 && f2.$$typeof === Ha && Ng(f2) === b2.type)) return d2 = e(b2, c2.props), d2.ref = Lg(a2, b2, c2), d2.return = a2, d2;
          d2 = Rg(c2.type, c2.key, c2.props, null, a2.mode, d2);
          d2.ref = Lg(a2, b2, c2);
          d2.return = a2;
          return d2;
        }
        __name(k, "k");
        function l(a2, b2, c2, d2) {
          if (null === b2 || 4 !== b2.tag || b2.stateNode.containerInfo !== c2.containerInfo || b2.stateNode.implementation !== c2.implementation) return b2 = Sg(c2, a2.mode, d2), b2.return = a2, b2;
          b2 = e(b2, c2.children || []);
          b2.return = a2;
          return b2;
        }
        __name(l, "l");
        function m(a2, b2, c2, d2, f2) {
          if (null === b2 || 7 !== b2.tag) return b2 = Tg(c2, a2.mode, d2, f2), b2.return = a2, b2;
          b2 = e(b2, c2);
          b2.return = a2;
          return b2;
        }
        __name(m, "m");
        function q(a2, b2, c2) {
          if ("string" === typeof b2 && "" !== b2 || "number" === typeof b2) return b2 = Qg("" + b2, a2.mode, c2), b2.return = a2, b2;
          if ("object" === typeof b2 && null !== b2) {
            switch (b2.$$typeof) {
              case va:
                return c2 = Rg(b2.type, b2.key, b2.props, null, a2.mode, c2), c2.ref = Lg(a2, null, b2), c2.return = a2, c2;
              case wa:
                return b2 = Sg(b2, a2.mode, c2), b2.return = a2, b2;
              case Ha:
                var d2 = b2._init;
                return q(a2, d2(b2._payload), c2);
            }
            if (eb(b2) || Ka(b2)) return b2 = Tg(b2, a2.mode, c2, null), b2.return = a2, b2;
            Mg(a2, b2);
          }
          return null;
        }
        __name(q, "q");
        function r(a2, b2, c2, d2) {
          var e2 = null !== b2 ? b2.key : null;
          if ("string" === typeof c2 && "" !== c2 || "number" === typeof c2) return null !== e2 ? null : h(a2, b2, "" + c2, d2);
          if ("object" === typeof c2 && null !== c2) {
            switch (c2.$$typeof) {
              case va:
                return c2.key === e2 ? k(a2, b2, c2, d2) : null;
              case wa:
                return c2.key === e2 ? l(a2, b2, c2, d2) : null;
              case Ha:
                return e2 = c2._init, r(
                  a2,
                  b2,
                  e2(c2._payload),
                  d2
                );
            }
            if (eb(c2) || Ka(c2)) return null !== e2 ? null : m(a2, b2, c2, d2, null);
            Mg(a2, c2);
          }
          return null;
        }
        __name(r, "r");
        function y(a2, b2, c2, d2, e2) {
          if ("string" === typeof d2 && "" !== d2 || "number" === typeof d2) return a2 = a2.get(c2) || null, h(b2, a2, "" + d2, e2);
          if ("object" === typeof d2 && null !== d2) {
            switch (d2.$$typeof) {
              case va:
                return a2 = a2.get(null === d2.key ? c2 : d2.key) || null, k(b2, a2, d2, e2);
              case wa:
                return a2 = a2.get(null === d2.key ? c2 : d2.key) || null, l(b2, a2, d2, e2);
              case Ha:
                var f2 = d2._init;
                return y(a2, b2, c2, f2(d2._payload), e2);
            }
            if (eb(d2) || Ka(d2)) return a2 = a2.get(c2) || null, m(b2, a2, d2, e2, null);
            Mg(b2, d2);
          }
          return null;
        }
        __name(y, "y");
        function n(e2, g2, h2, k2) {
          for (var l2 = null, m2 = null, u = g2, w = g2 = 0, x = null; null !== u && w < h2.length; w++) {
            u.index > w ? (x = u, u = null) : x = u.sibling;
            var n2 = r(e2, u, h2[w], k2);
            if (null === n2) {
              null === u && (u = x);
              break;
            }
            a && u && null === n2.alternate && b(e2, u);
            g2 = f(n2, g2, w);
            null === m2 ? l2 = n2 : m2.sibling = n2;
            m2 = n2;
            u = x;
          }
          if (w === h2.length) return c(e2, u), I && tg(e2, w), l2;
          if (null === u) {
            for (; w < h2.length; w++) u = q(e2, h2[w], k2), null !== u && (g2 = f(u, g2, w), null === m2 ? l2 = u : m2.sibling = u, m2 = u);
            I && tg(e2, w);
            return l2;
          }
          for (u = d(e2, u); w < h2.length; w++) x = y(u, e2, w, h2[w], k2), null !== x && (a && null !== x.alternate && u.delete(null === x.key ? w : x.key), g2 = f(x, g2, w), null === m2 ? l2 = x : m2.sibling = x, m2 = x);
          a && u.forEach(function(a2) {
            return b(e2, a2);
          });
          I && tg(e2, w);
          return l2;
        }
        __name(n, "n");
        function t(e2, g2, h2, k2) {
          var l2 = Ka(h2);
          if ("function" !== typeof l2) throw Error(p(150));
          h2 = l2.call(h2);
          if (null == h2) throw Error(p(151));
          for (var u = l2 = null, m2 = g2, w = g2 = 0, x = null, n2 = h2.next(); null !== m2 && !n2.done; w++, n2 = h2.next()) {
            m2.index > w ? (x = m2, m2 = null) : x = m2.sibling;
            var t2 = r(e2, m2, n2.value, k2);
            if (null === t2) {
              null === m2 && (m2 = x);
              break;
            }
            a && m2 && null === t2.alternate && b(e2, m2);
            g2 = f(t2, g2, w);
            null === u ? l2 = t2 : u.sibling = t2;
            u = t2;
            m2 = x;
          }
          if (n2.done) return c(
            e2,
            m2
          ), I && tg(e2, w), l2;
          if (null === m2) {
            for (; !n2.done; w++, n2 = h2.next()) n2 = q(e2, n2.value, k2), null !== n2 && (g2 = f(n2, g2, w), null === u ? l2 = n2 : u.sibling = n2, u = n2);
            I && tg(e2, w);
            return l2;
          }
          for (m2 = d(e2, m2); !n2.done; w++, n2 = h2.next()) n2 = y(m2, e2, w, n2.value, k2), null !== n2 && (a && null !== n2.alternate && m2.delete(null === n2.key ? w : n2.key), g2 = f(n2, g2, w), null === u ? l2 = n2 : u.sibling = n2, u = n2);
          a && m2.forEach(function(a2) {
            return b(e2, a2);
          });
          I && tg(e2, w);
          return l2;
        }
        __name(t, "t");
        function J(a2, d2, f2, h2) {
          "object" === typeof f2 && null !== f2 && f2.type === ya && null === f2.key && (f2 = f2.props.children);
          if ("object" === typeof f2 && null !== f2) {
            switch (f2.$$typeof) {
              case va:
                a: {
                  for (var k2 = f2.key, l2 = d2; null !== l2; ) {
                    if (l2.key === k2) {
                      k2 = f2.type;
                      if (k2 === ya) {
                        if (7 === l2.tag) {
                          c(a2, l2.sibling);
                          d2 = e(l2, f2.props.children);
                          d2.return = a2;
                          a2 = d2;
                          break a;
                        }
                      } else if (l2.elementType === k2 || "object" === typeof k2 && null !== k2 && k2.$$typeof === Ha && Ng(k2) === l2.type) {
                        c(a2, l2.sibling);
                        d2 = e(l2, f2.props);
                        d2.ref = Lg(a2, l2, f2);
                        d2.return = a2;
                        a2 = d2;
                        break a;
                      }
                      c(a2, l2);
                      break;
                    } else b(a2, l2);
                    l2 = l2.sibling;
                  }
                  f2.type === ya ? (d2 = Tg(f2.props.children, a2.mode, h2, f2.key), d2.return = a2, a2 = d2) : (h2 = Rg(f2.type, f2.key, f2.props, null, a2.mode, h2), h2.ref = Lg(a2, d2, f2), h2.return = a2, a2 = h2);
                }
                return g(a2);
              case wa:
                a: {
                  for (l2 = f2.key; null !== d2; ) {
                    if (d2.key === l2) if (4 === d2.tag && d2.stateNode.containerInfo === f2.containerInfo && d2.stateNode.implementation === f2.implementation) {
                      c(a2, d2.sibling);
                      d2 = e(d2, f2.children || []);
                      d2.return = a2;
                      a2 = d2;
                      break a;
                    } else {
                      c(a2, d2);
                      break;
                    }
                    else b(a2, d2);
                    d2 = d2.sibling;
                  }
                  d2 = Sg(f2, a2.mode, h2);
                  d2.return = a2;
                  a2 = d2;
                }
                return g(a2);
              case Ha:
                return l2 = f2._init, J(a2, d2, l2(f2._payload), h2);
            }
            if (eb(f2)) return n(a2, d2, f2, h2);
            if (Ka(f2)) return t(a2, d2, f2, h2);
            Mg(a2, f2);
          }
          return "string" === typeof f2 && "" !== f2 || "number" === typeof f2 ? (f2 = "" + f2, null !== d2 && 6 === d2.tag ? (c(a2, d2.sibling), d2 = e(d2, f2), d2.return = a2, a2 = d2) : (c(a2, d2), d2 = Qg(f2, a2.mode, h2), d2.return = a2, a2 = d2), g(a2)) : c(a2, d2);
        }
        __name(J, "J");
        return J;
      }
      __name(Og, "Og");
      var Ug = Og(true);
      var Vg = Og(false);
      var Wg = Uf(null);
      var Xg = null;
      var Yg = null;
      var Zg = null;
      function $g() {
        Zg = Yg = Xg = null;
      }
      __name($g, "$g");
      function ah(a) {
        var b = Wg.current;
        E(Wg);
        a._currentValue = b;
      }
      __name(ah, "ah");
      function bh(a, b, c) {
        for (; null !== a; ) {
          var d = a.alternate;
          (a.childLanes & b) !== b ? (a.childLanes |= b, null !== d && (d.childLanes |= b)) : null !== d && (d.childLanes & b) !== b && (d.childLanes |= b);
          if (a === c) break;
          a = a.return;
        }
      }
      __name(bh, "bh");
      function ch(a, b) {
        Xg = a;
        Zg = Yg = null;
        a = a.dependencies;
        null !== a && null !== a.firstContext && (0 !== (a.lanes & b) && (dh = true), a.firstContext = null);
      }
      __name(ch, "ch");
      function eh(a) {
        var b = a._currentValue;
        if (Zg !== a) if (a = { context: a, memoizedValue: b, next: null }, null === Yg) {
          if (null === Xg) throw Error(p(308));
          Yg = a;
          Xg.dependencies = { lanes: 0, firstContext: a };
        } else Yg = Yg.next = a;
        return b;
      }
      __name(eh, "eh");
      var fh = null;
      function gh(a) {
        null === fh ? fh = [a] : fh.push(a);
      }
      __name(gh, "gh");
      function hh(a, b, c, d) {
        var e = b.interleaved;
        null === e ? (c.next = c, gh(b)) : (c.next = e.next, e.next = c);
        b.interleaved = c;
        return ih(a, d);
      }
      __name(hh, "hh");
      function ih(a, b) {
        a.lanes |= b;
        var c = a.alternate;
        null !== c && (c.lanes |= b);
        c = a;
        for (a = a.return; null !== a; ) a.childLanes |= b, c = a.alternate, null !== c && (c.childLanes |= b), c = a, a = a.return;
        return 3 === c.tag ? c.stateNode : null;
      }
      __name(ih, "ih");
      var jh = false;
      function kh(a) {
        a.updateQueue = { baseState: a.memoizedState, firstBaseUpdate: null, lastBaseUpdate: null, shared: { pending: null, interleaved: null, lanes: 0 }, effects: null };
      }
      __name(kh, "kh");
      function lh(a, b) {
        a = a.updateQueue;
        b.updateQueue === a && (b.updateQueue = { baseState: a.baseState, firstBaseUpdate: a.firstBaseUpdate, lastBaseUpdate: a.lastBaseUpdate, shared: a.shared, effects: a.effects });
      }
      __name(lh, "lh");
      function mh(a, b) {
        return { eventTime: a, lane: b, tag: 0, payload: null, callback: null, next: null };
      }
      __name(mh, "mh");
      function nh(a, b, c) {
        var d = a.updateQueue;
        if (null === d) return null;
        d = d.shared;
        if (0 !== (K & 2)) {
          var e = d.pending;
          null === e ? b.next = b : (b.next = e.next, e.next = b);
          d.pending = b;
          return ih(a, c);
        }
        e = d.interleaved;
        null === e ? (b.next = b, gh(d)) : (b.next = e.next, e.next = b);
        d.interleaved = b;
        return ih(a, c);
      }
      __name(nh, "nh");
      function oh(a, b, c) {
        b = b.updateQueue;
        if (null !== b && (b = b.shared, 0 !== (c & 4194240))) {
          var d = b.lanes;
          d &= a.pendingLanes;
          c |= d;
          b.lanes = c;
          Cc(a, c);
        }
      }
      __name(oh, "oh");
      function ph(a, b) {
        var c = a.updateQueue, d = a.alternate;
        if (null !== d && (d = d.updateQueue, c === d)) {
          var e = null, f = null;
          c = c.firstBaseUpdate;
          if (null !== c) {
            do {
              var g = { eventTime: c.eventTime, lane: c.lane, tag: c.tag, payload: c.payload, callback: c.callback, next: null };
              null === f ? e = f = g : f = f.next = g;
              c = c.next;
            } while (null !== c);
            null === f ? e = f = b : f = f.next = b;
          } else e = f = b;
          c = { baseState: d.baseState, firstBaseUpdate: e, lastBaseUpdate: f, shared: d.shared, effects: d.effects };
          a.updateQueue = c;
          return;
        }
        a = c.lastBaseUpdate;
        null === a ? c.firstBaseUpdate = b : a.next = b;
        c.lastBaseUpdate = b;
      }
      __name(ph, "ph");
      function qh(a, b, c, d) {
        var e = a.updateQueue;
        jh = false;
        var f = e.firstBaseUpdate, g = e.lastBaseUpdate, h = e.shared.pending;
        if (null !== h) {
          e.shared.pending = null;
          var k = h, l = k.next;
          k.next = null;
          null === g ? f = l : g.next = l;
          g = k;
          var m = a.alternate;
          null !== m && (m = m.updateQueue, h = m.lastBaseUpdate, h !== g && (null === h ? m.firstBaseUpdate = l : h.next = l, m.lastBaseUpdate = k));
        }
        if (null !== f) {
          var q = e.baseState;
          g = 0;
          m = l = k = null;
          h = f;
          do {
            var r = h.lane, y = h.eventTime;
            if ((d & r) === r) {
              null !== m && (m = m.next = {
                eventTime: y,
                lane: 0,
                tag: h.tag,
                payload: h.payload,
                callback: h.callback,
                next: null
              });
              a: {
                var n = a, t = h;
                r = b;
                y = c;
                switch (t.tag) {
                  case 1:
                    n = t.payload;
                    if ("function" === typeof n) {
                      q = n.call(y, q, r);
                      break a;
                    }
                    q = n;
                    break a;
                  case 3:
                    n.flags = n.flags & -65537 | 128;
                  case 0:
                    n = t.payload;
                    r = "function" === typeof n ? n.call(y, q, r) : n;
                    if (null === r || void 0 === r) break a;
                    q = A({}, q, r);
                    break a;
                  case 2:
                    jh = true;
                }
              }
              null !== h.callback && 0 !== h.lane && (a.flags |= 64, r = e.effects, null === r ? e.effects = [h] : r.push(h));
            } else y = { eventTime: y, lane: r, tag: h.tag, payload: h.payload, callback: h.callback, next: null }, null === m ? (l = m = y, k = q) : m = m.next = y, g |= r;
            h = h.next;
            if (null === h) if (h = e.shared.pending, null === h) break;
            else r = h, h = r.next, r.next = null, e.lastBaseUpdate = r, e.shared.pending = null;
          } while (1);
          null === m && (k = q);
          e.baseState = k;
          e.firstBaseUpdate = l;
          e.lastBaseUpdate = m;
          b = e.shared.interleaved;
          if (null !== b) {
            e = b;
            do
              g |= e.lane, e = e.next;
            while (e !== b);
          } else null === f && (e.shared.lanes = 0);
          rh |= g;
          a.lanes = g;
          a.memoizedState = q;
        }
      }
      __name(qh, "qh");
      function sh(a, b, c) {
        a = b.effects;
        b.effects = null;
        if (null !== a) for (b = 0; b < a.length; b++) {
          var d = a[b], e = d.callback;
          if (null !== e) {
            d.callback = null;
            d = c;
            if ("function" !== typeof e) throw Error(p(191, e));
            e.call(d);
          }
        }
      }
      __name(sh, "sh");
      var th = {};
      var uh = Uf(th);
      var vh = Uf(th);
      var wh = Uf(th);
      function xh(a) {
        if (a === th) throw Error(p(174));
        return a;
      }
      __name(xh, "xh");
      function yh(a, b) {
        G(wh, b);
        G(vh, a);
        G(uh, th);
        a = b.nodeType;
        switch (a) {
          case 9:
          case 11:
            b = (b = b.documentElement) ? b.namespaceURI : lb(null, "");
            break;
          default:
            a = 8 === a ? b.parentNode : b, b = a.namespaceURI || null, a = a.tagName, b = lb(b, a);
        }
        E(uh);
        G(uh, b);
      }
      __name(yh, "yh");
      function zh() {
        E(uh);
        E(vh);
        E(wh);
      }
      __name(zh, "zh");
      function Ah(a) {
        xh(wh.current);
        var b = xh(uh.current);
        var c = lb(b, a.type);
        b !== c && (G(vh, a), G(uh, c));
      }
      __name(Ah, "Ah");
      function Bh(a) {
        vh.current === a && (E(uh), E(vh));
      }
      __name(Bh, "Bh");
      var L = Uf(0);
      function Ch(a) {
        for (var b = a; null !== b; ) {
          if (13 === b.tag) {
            var c = b.memoizedState;
            if (null !== c && (c = c.dehydrated, null === c || "$?" === c.data || "$!" === c.data)) return b;
          } else if (19 === b.tag && void 0 !== b.memoizedProps.revealOrder) {
            if (0 !== (b.flags & 128)) return b;
          } else if (null !== b.child) {
            b.child.return = b;
            b = b.child;
            continue;
          }
          if (b === a) break;
          for (; null === b.sibling; ) {
            if (null === b.return || b.return === a) return null;
            b = b.return;
          }
          b.sibling.return = b.return;
          b = b.sibling;
        }
        return null;
      }
      __name(Ch, "Ch");
      var Dh = [];
      function Eh() {
        for (var a = 0; a < Dh.length; a++) Dh[a]._workInProgressVersionPrimary = null;
        Dh.length = 0;
      }
      __name(Eh, "Eh");
      var Fh = ua.ReactCurrentDispatcher;
      var Gh = ua.ReactCurrentBatchConfig;
      var Hh = 0;
      var M = null;
      var N = null;
      var O = null;
      var Ih = false;
      var Jh = false;
      var Kh = 0;
      var Lh = 0;
      function P() {
        throw Error(p(321));
      }
      __name(P, "P");
      function Mh(a, b) {
        if (null === b) return false;
        for (var c = 0; c < b.length && c < a.length; c++) if (!He(a[c], b[c])) return false;
        return true;
      }
      __name(Mh, "Mh");
      function Nh(a, b, c, d, e, f) {
        Hh = f;
        M = b;
        b.memoizedState = null;
        b.updateQueue = null;
        b.lanes = 0;
        Fh.current = null === a || null === a.memoizedState ? Oh : Ph;
        a = c(d, e);
        if (Jh) {
          f = 0;
          do {
            Jh = false;
            Kh = 0;
            if (25 <= f) throw Error(p(301));
            f += 1;
            O = N = null;
            b.updateQueue = null;
            Fh.current = Qh;
            a = c(d, e);
          } while (Jh);
        }
        Fh.current = Rh;
        b = null !== N && null !== N.next;
        Hh = 0;
        O = N = M = null;
        Ih = false;
        if (b) throw Error(p(300));
        return a;
      }
      __name(Nh, "Nh");
      function Sh() {
        var a = 0 !== Kh;
        Kh = 0;
        return a;
      }
      __name(Sh, "Sh");
      function Th() {
        var a = { memoizedState: null, baseState: null, baseQueue: null, queue: null, next: null };
        null === O ? M.memoizedState = O = a : O = O.next = a;
        return O;
      }
      __name(Th, "Th");
      function Uh() {
        if (null === N) {
          var a = M.alternate;
          a = null !== a ? a.memoizedState : null;
        } else a = N.next;
        var b = null === O ? M.memoizedState : O.next;
        if (null !== b) O = b, N = a;
        else {
          if (null === a) throw Error(p(310));
          N = a;
          a = { memoizedState: N.memoizedState, baseState: N.baseState, baseQueue: N.baseQueue, queue: N.queue, next: null };
          null === O ? M.memoizedState = O = a : O = O.next = a;
        }
        return O;
      }
      __name(Uh, "Uh");
      function Vh(a, b) {
        return "function" === typeof b ? b(a) : b;
      }
      __name(Vh, "Vh");
      function Wh(a) {
        var b = Uh(), c = b.queue;
        if (null === c) throw Error(p(311));
        c.lastRenderedReducer = a;
        var d = N, e = d.baseQueue, f = c.pending;
        if (null !== f) {
          if (null !== e) {
            var g = e.next;
            e.next = f.next;
            f.next = g;
          }
          d.baseQueue = e = f;
          c.pending = null;
        }
        if (null !== e) {
          f = e.next;
          d = d.baseState;
          var h = g = null, k = null, l = f;
          do {
            var m = l.lane;
            if ((Hh & m) === m) null !== k && (k = k.next = { lane: 0, action: l.action, hasEagerState: l.hasEagerState, eagerState: l.eagerState, next: null }), d = l.hasEagerState ? l.eagerState : a(d, l.action);
            else {
              var q = {
                lane: m,
                action: l.action,
                hasEagerState: l.hasEagerState,
                eagerState: l.eagerState,
                next: null
              };
              null === k ? (h = k = q, g = d) : k = k.next = q;
              M.lanes |= m;
              rh |= m;
            }
            l = l.next;
          } while (null !== l && l !== f);
          null === k ? g = d : k.next = h;
          He(d, b.memoizedState) || (dh = true);
          b.memoizedState = d;
          b.baseState = g;
          b.baseQueue = k;
          c.lastRenderedState = d;
        }
        a = c.interleaved;
        if (null !== a) {
          e = a;
          do
            f = e.lane, M.lanes |= f, rh |= f, e = e.next;
          while (e !== a);
        } else null === e && (c.lanes = 0);
        return [b.memoizedState, c.dispatch];
      }
      __name(Wh, "Wh");
      function Xh(a) {
        var b = Uh(), c = b.queue;
        if (null === c) throw Error(p(311));
        c.lastRenderedReducer = a;
        var d = c.dispatch, e = c.pending, f = b.memoizedState;
        if (null !== e) {
          c.pending = null;
          var g = e = e.next;
          do
            f = a(f, g.action), g = g.next;
          while (g !== e);
          He(f, b.memoizedState) || (dh = true);
          b.memoizedState = f;
          null === b.baseQueue && (b.baseState = f);
          c.lastRenderedState = f;
        }
        return [f, d];
      }
      __name(Xh, "Xh");
      function Yh() {
      }
      __name(Yh, "Yh");
      function Zh(a, b) {
        var c = M, d = Uh(), e = b(), f = !He(d.memoizedState, e);
        f && (d.memoizedState = e, dh = true);
        d = d.queue;
        $h(ai.bind(null, c, d, a), [a]);
        if (d.getSnapshot !== b || f || null !== O && O.memoizedState.tag & 1) {
          c.flags |= 2048;
          bi(9, ci.bind(null, c, d, e, b), void 0, null);
          if (null === Q) throw Error(p(349));
          0 !== (Hh & 30) || di(c, b, e);
        }
        return e;
      }
      __name(Zh, "Zh");
      function di(a, b, c) {
        a.flags |= 16384;
        a = { getSnapshot: b, value: c };
        b = M.updateQueue;
        null === b ? (b = { lastEffect: null, stores: null }, M.updateQueue = b, b.stores = [a]) : (c = b.stores, null === c ? b.stores = [a] : c.push(a));
      }
      __name(di, "di");
      function ci(a, b, c, d) {
        b.value = c;
        b.getSnapshot = d;
        ei(b) && fi(a);
      }
      __name(ci, "ci");
      function ai(a, b, c) {
        return c(function() {
          ei(b) && fi(a);
        });
      }
      __name(ai, "ai");
      function ei(a) {
        var b = a.getSnapshot;
        a = a.value;
        try {
          var c = b();
          return !He(a, c);
        } catch (d) {
          return true;
        }
      }
      __name(ei, "ei");
      function fi(a) {
        var b = ih(a, 1);
        null !== b && gi(b, a, 1, -1);
      }
      __name(fi, "fi");
      function hi(a) {
        var b = Th();
        "function" === typeof a && (a = a());
        b.memoizedState = b.baseState = a;
        a = { pending: null, interleaved: null, lanes: 0, dispatch: null, lastRenderedReducer: Vh, lastRenderedState: a };
        b.queue = a;
        a = a.dispatch = ii.bind(null, M, a);
        return [b.memoizedState, a];
      }
      __name(hi, "hi");
      function bi(a, b, c, d) {
        a = { tag: a, create: b, destroy: c, deps: d, next: null };
        b = M.updateQueue;
        null === b ? (b = { lastEffect: null, stores: null }, M.updateQueue = b, b.lastEffect = a.next = a) : (c = b.lastEffect, null === c ? b.lastEffect = a.next = a : (d = c.next, c.next = a, a.next = d, b.lastEffect = a));
        return a;
      }
      __name(bi, "bi");
      function ji() {
        return Uh().memoizedState;
      }
      __name(ji, "ji");
      function ki(a, b, c, d) {
        var e = Th();
        M.flags |= a;
        e.memoizedState = bi(1 | b, c, void 0, void 0 === d ? null : d);
      }
      __name(ki, "ki");
      function li(a, b, c, d) {
        var e = Uh();
        d = void 0 === d ? null : d;
        var f = void 0;
        if (null !== N) {
          var g = N.memoizedState;
          f = g.destroy;
          if (null !== d && Mh(d, g.deps)) {
            e.memoizedState = bi(b, c, f, d);
            return;
          }
        }
        M.flags |= a;
        e.memoizedState = bi(1 | b, c, f, d);
      }
      __name(li, "li");
      function mi(a, b) {
        return ki(8390656, 8, a, b);
      }
      __name(mi, "mi");
      function $h(a, b) {
        return li(2048, 8, a, b);
      }
      __name($h, "$h");
      function ni(a, b) {
        return li(4, 2, a, b);
      }
      __name(ni, "ni");
      function oi(a, b) {
        return li(4, 4, a, b);
      }
      __name(oi, "oi");
      function pi(a, b) {
        if ("function" === typeof b) return a = a(), b(a), function() {
          b(null);
        };
        if (null !== b && void 0 !== b) return a = a(), b.current = a, function() {
          b.current = null;
        };
      }
      __name(pi, "pi");
      function qi(a, b, c) {
        c = null !== c && void 0 !== c ? c.concat([a]) : null;
        return li(4, 4, pi.bind(null, b, a), c);
      }
      __name(qi, "qi");
      function ri() {
      }
      __name(ri, "ri");
      function si(a, b) {
        var c = Uh();
        b = void 0 === b ? null : b;
        var d = c.memoizedState;
        if (null !== d && null !== b && Mh(b, d[1])) return d[0];
        c.memoizedState = [a, b];
        return a;
      }
      __name(si, "si");
      function ti(a, b) {
        var c = Uh();
        b = void 0 === b ? null : b;
        var d = c.memoizedState;
        if (null !== d && null !== b && Mh(b, d[1])) return d[0];
        a = a();
        c.memoizedState = [a, b];
        return a;
      }
      __name(ti, "ti");
      function ui(a, b, c) {
        if (0 === (Hh & 21)) return a.baseState && (a.baseState = false, dh = true), a.memoizedState = c;
        He(c, b) || (c = yc(), M.lanes |= c, rh |= c, a.baseState = true);
        return b;
      }
      __name(ui, "ui");
      function vi(a, b) {
        var c = C;
        C = 0 !== c && 4 > c ? c : 4;
        a(true);
        var d = Gh.transition;
        Gh.transition = {};
        try {
          a(false), b();
        } finally {
          C = c, Gh.transition = d;
        }
      }
      __name(vi, "vi");
      function wi() {
        return Uh().memoizedState;
      }
      __name(wi, "wi");
      function xi(a, b, c) {
        var d = yi(a);
        c = { lane: d, action: c, hasEagerState: false, eagerState: null, next: null };
        if (zi(a)) Ai(b, c);
        else if (c = hh(a, b, c, d), null !== c) {
          var e = R();
          gi(c, a, d, e);
          Bi(c, b, d);
        }
      }
      __name(xi, "xi");
      function ii(a, b, c) {
        var d = yi(a), e = { lane: d, action: c, hasEagerState: false, eagerState: null, next: null };
        if (zi(a)) Ai(b, e);
        else {
          var f = a.alternate;
          if (0 === a.lanes && (null === f || 0 === f.lanes) && (f = b.lastRenderedReducer, null !== f)) try {
            var g = b.lastRenderedState, h = f(g, c);
            e.hasEagerState = true;
            e.eagerState = h;
            if (He(h, g)) {
              var k = b.interleaved;
              null === k ? (e.next = e, gh(b)) : (e.next = k.next, k.next = e);
              b.interleaved = e;
              return;
            }
          } catch (l) {
          } finally {
          }
          c = hh(a, b, e, d);
          null !== c && (e = R(), gi(c, a, d, e), Bi(c, b, d));
        }
      }
      __name(ii, "ii");
      function zi(a) {
        var b = a.alternate;
        return a === M || null !== b && b === M;
      }
      __name(zi, "zi");
      function Ai(a, b) {
        Jh = Ih = true;
        var c = a.pending;
        null === c ? b.next = b : (b.next = c.next, c.next = b);
        a.pending = b;
      }
      __name(Ai, "Ai");
      function Bi(a, b, c) {
        if (0 !== (c & 4194240)) {
          var d = b.lanes;
          d &= a.pendingLanes;
          c |= d;
          b.lanes = c;
          Cc(a, c);
        }
      }
      __name(Bi, "Bi");
      var Rh = { readContext: eh, useCallback: P, useContext: P, useEffect: P, useImperativeHandle: P, useInsertionEffect: P, useLayoutEffect: P, useMemo: P, useReducer: P, useRef: P, useState: P, useDebugValue: P, useDeferredValue: P, useTransition: P, useMutableSource: P, useSyncExternalStore: P, useId: P, unstable_isNewReconciler: false };
      var Oh = { readContext: eh, useCallback: /* @__PURE__ */ __name(function(a, b) {
        Th().memoizedState = [a, void 0 === b ? null : b];
        return a;
      }, "useCallback"), useContext: eh, useEffect: mi, useImperativeHandle: /* @__PURE__ */ __name(function(a, b, c) {
        c = null !== c && void 0 !== c ? c.concat([a]) : null;
        return ki(
          4194308,
          4,
          pi.bind(null, b, a),
          c
        );
      }, "useImperativeHandle"), useLayoutEffect: /* @__PURE__ */ __name(function(a, b) {
        return ki(4194308, 4, a, b);
      }, "useLayoutEffect"), useInsertionEffect: /* @__PURE__ */ __name(function(a, b) {
        return ki(4, 2, a, b);
      }, "useInsertionEffect"), useMemo: /* @__PURE__ */ __name(function(a, b) {
        var c = Th();
        b = void 0 === b ? null : b;
        a = a();
        c.memoizedState = [a, b];
        return a;
      }, "useMemo"), useReducer: /* @__PURE__ */ __name(function(a, b, c) {
        var d = Th();
        b = void 0 !== c ? c(b) : b;
        d.memoizedState = d.baseState = b;
        a = { pending: null, interleaved: null, lanes: 0, dispatch: null, lastRenderedReducer: a, lastRenderedState: b };
        d.queue = a;
        a = a.dispatch = xi.bind(null, M, a);
        return [d.memoizedState, a];
      }, "useReducer"), useRef: /* @__PURE__ */ __name(function(a) {
        var b = Th();
        a = { current: a };
        return b.memoizedState = a;
      }, "useRef"), useState: hi, useDebugValue: ri, useDeferredValue: /* @__PURE__ */ __name(function(a) {
        return Th().memoizedState = a;
      }, "useDeferredValue"), useTransition: /* @__PURE__ */ __name(function() {
        var a = hi(false), b = a[0];
        a = vi.bind(null, a[1]);
        Th().memoizedState = a;
        return [b, a];
      }, "useTransition"), useMutableSource: /* @__PURE__ */ __name(function() {
      }, "useMutableSource"), useSyncExternalStore: /* @__PURE__ */ __name(function(a, b, c) {
        var d = M, e = Th();
        if (I) {
          if (void 0 === c) throw Error(p(407));
          c = c();
        } else {
          c = b();
          if (null === Q) throw Error(p(349));
          0 !== (Hh & 30) || di(d, b, c);
        }
        e.memoizedState = c;
        var f = { value: c, getSnapshot: b };
        e.queue = f;
        mi(ai.bind(
          null,
          d,
          f,
          a
        ), [a]);
        d.flags |= 2048;
        bi(9, ci.bind(null, d, f, c, b), void 0, null);
        return c;
      }, "useSyncExternalStore"), useId: /* @__PURE__ */ __name(function() {
        var a = Th(), b = Q.identifierPrefix;
        if (I) {
          var c = sg;
          var d = rg;
          c = (d & ~(1 << 32 - oc(d) - 1)).toString(32) + c;
          b = ":" + b + "R" + c;
          c = Kh++;
          0 < c && (b += "H" + c.toString(32));
          b += ":";
        } else c = Lh++, b = ":" + b + "r" + c.toString(32) + ":";
        return a.memoizedState = b;
      }, "useId"), unstable_isNewReconciler: false };
      var Ph = {
        readContext: eh,
        useCallback: si,
        useContext: eh,
        useEffect: $h,
        useImperativeHandle: qi,
        useInsertionEffect: ni,
        useLayoutEffect: oi,
        useMemo: ti,
        useReducer: Wh,
        useRef: ji,
        useState: /* @__PURE__ */ __name(function() {
          return Wh(Vh);
        }, "useState"),
        useDebugValue: ri,
        useDeferredValue: /* @__PURE__ */ __name(function(a) {
          var b = Uh();
          return ui(b, N.memoizedState, a);
        }, "useDeferredValue"),
        useTransition: /* @__PURE__ */ __name(function() {
          var a = Wh(Vh)[0], b = Uh().memoizedState;
          return [a, b];
        }, "useTransition"),
        useMutableSource: Yh,
        useSyncExternalStore: Zh,
        useId: wi,
        unstable_isNewReconciler: false
      };
      var Qh = { readContext: eh, useCallback: si, useContext: eh, useEffect: $h, useImperativeHandle: qi, useInsertionEffect: ni, useLayoutEffect: oi, useMemo: ti, useReducer: Xh, useRef: ji, useState: /* @__PURE__ */ __name(function() {
        return Xh(Vh);
      }, "useState"), useDebugValue: ri, useDeferredValue: /* @__PURE__ */ __name(function(a) {
        var b = Uh();
        return null === N ? b.memoizedState = a : ui(b, N.memoizedState, a);
      }, "useDeferredValue"), useTransition: /* @__PURE__ */ __name(function() {
        var a = Xh(Vh)[0], b = Uh().memoizedState;
        return [a, b];
      }, "useTransition"), useMutableSource: Yh, useSyncExternalStore: Zh, useId: wi, unstable_isNewReconciler: false };
      function Ci(a, b) {
        if (a && a.defaultProps) {
          b = A({}, b);
          a = a.defaultProps;
          for (var c in a) void 0 === b[c] && (b[c] = a[c]);
          return b;
        }
        return b;
      }
      __name(Ci, "Ci");
      function Di(a, b, c, d) {
        b = a.memoizedState;
        c = c(d, b);
        c = null === c || void 0 === c ? b : A({}, b, c);
        a.memoizedState = c;
        0 === a.lanes && (a.updateQueue.baseState = c);
      }
      __name(Di, "Di");
      var Ei = { isMounted: /* @__PURE__ */ __name(function(a) {
        return (a = a._reactInternals) ? Vb(a) === a : false;
      }, "isMounted"), enqueueSetState: /* @__PURE__ */ __name(function(a, b, c) {
        a = a._reactInternals;
        var d = R(), e = yi(a), f = mh(d, e);
        f.payload = b;
        void 0 !== c && null !== c && (f.callback = c);
        b = nh(a, f, e);
        null !== b && (gi(b, a, e, d), oh(b, a, e));
      }, "enqueueSetState"), enqueueReplaceState: /* @__PURE__ */ __name(function(a, b, c) {
        a = a._reactInternals;
        var d = R(), e = yi(a), f = mh(d, e);
        f.tag = 1;
        f.payload = b;
        void 0 !== c && null !== c && (f.callback = c);
        b = nh(a, f, e);
        null !== b && (gi(b, a, e, d), oh(b, a, e));
      }, "enqueueReplaceState"), enqueueForceUpdate: /* @__PURE__ */ __name(function(a, b) {
        a = a._reactInternals;
        var c = R(), d = yi(a), e = mh(c, d);
        e.tag = 2;
        void 0 !== b && null !== b && (e.callback = b);
        b = nh(a, e, d);
        null !== b && (gi(b, a, d, c), oh(b, a, d));
      }, "enqueueForceUpdate") };
      function Fi(a, b, c, d, e, f, g) {
        a = a.stateNode;
        return "function" === typeof a.shouldComponentUpdate ? a.shouldComponentUpdate(d, f, g) : b.prototype && b.prototype.isPureReactComponent ? !Ie(c, d) || !Ie(e, f) : true;
      }
      __name(Fi, "Fi");
      function Gi(a, b, c) {
        var d = false, e = Vf;
        var f = b.contextType;
        "object" === typeof f && null !== f ? f = eh(f) : (e = Zf(b) ? Xf : H.current, d = b.contextTypes, f = (d = null !== d && void 0 !== d) ? Yf(a, e) : Vf);
        b = new b(c, f);
        a.memoizedState = null !== b.state && void 0 !== b.state ? b.state : null;
        b.updater = Ei;
        a.stateNode = b;
        b._reactInternals = a;
        d && (a = a.stateNode, a.__reactInternalMemoizedUnmaskedChildContext = e, a.__reactInternalMemoizedMaskedChildContext = f);
        return b;
      }
      __name(Gi, "Gi");
      function Hi(a, b, c, d) {
        a = b.state;
        "function" === typeof b.componentWillReceiveProps && b.componentWillReceiveProps(c, d);
        "function" === typeof b.UNSAFE_componentWillReceiveProps && b.UNSAFE_componentWillReceiveProps(c, d);
        b.state !== a && Ei.enqueueReplaceState(b, b.state, null);
      }
      __name(Hi, "Hi");
      function Ii(a, b, c, d) {
        var e = a.stateNode;
        e.props = c;
        e.state = a.memoizedState;
        e.refs = {};
        kh(a);
        var f = b.contextType;
        "object" === typeof f && null !== f ? e.context = eh(f) : (f = Zf(b) ? Xf : H.current, e.context = Yf(a, f));
        e.state = a.memoizedState;
        f = b.getDerivedStateFromProps;
        "function" === typeof f && (Di(a, b, f, c), e.state = a.memoizedState);
        "function" === typeof b.getDerivedStateFromProps || "function" === typeof e.getSnapshotBeforeUpdate || "function" !== typeof e.UNSAFE_componentWillMount && "function" !== typeof e.componentWillMount || (b = e.state, "function" === typeof e.componentWillMount && e.componentWillMount(), "function" === typeof e.UNSAFE_componentWillMount && e.UNSAFE_componentWillMount(), b !== e.state && Ei.enqueueReplaceState(e, e.state, null), qh(a, c, e, d), e.state = a.memoizedState);
        "function" === typeof e.componentDidMount && (a.flags |= 4194308);
      }
      __name(Ii, "Ii");
      function Ji(a, b) {
        try {
          var c = "", d = b;
          do
            c += Pa(d), d = d.return;
          while (d);
          var e = c;
        } catch (f) {
          e = "\nError generating stack: " + f.message + "\n" + f.stack;
        }
        return { value: a, source: b, stack: e, digest: null };
      }
      __name(Ji, "Ji");
      function Ki(a, b, c) {
        return { value: a, source: null, stack: null != c ? c : null, digest: null != b ? b : null };
      }
      __name(Ki, "Ki");
      function Li(a, b) {
        try {
          console.error(b.value);
        } catch (c) {
          setTimeout(function() {
            throw c;
          });
        }
      }
      __name(Li, "Li");
      var Mi = "function" === typeof WeakMap ? WeakMap : Map;
      function Ni(a, b, c) {
        c = mh(-1, c);
        c.tag = 3;
        c.payload = { element: null };
        var d = b.value;
        c.callback = function() {
          Oi || (Oi = true, Pi = d);
          Li(a, b);
        };
        return c;
      }
      __name(Ni, "Ni");
      function Qi(a, b, c) {
        c = mh(-1, c);
        c.tag = 3;
        var d = a.type.getDerivedStateFromError;
        if ("function" === typeof d) {
          var e = b.value;
          c.payload = function() {
            return d(e);
          };
          c.callback = function() {
            Li(a, b);
          };
        }
        var f = a.stateNode;
        null !== f && "function" === typeof f.componentDidCatch && (c.callback = function() {
          Li(a, b);
          "function" !== typeof d && (null === Ri ? Ri = /* @__PURE__ */ new Set([this]) : Ri.add(this));
          var c2 = b.stack;
          this.componentDidCatch(b.value, { componentStack: null !== c2 ? c2 : "" });
        });
        return c;
      }
      __name(Qi, "Qi");
      function Si(a, b, c) {
        var d = a.pingCache;
        if (null === d) {
          d = a.pingCache = new Mi();
          var e = /* @__PURE__ */ new Set();
          d.set(b, e);
        } else e = d.get(b), void 0 === e && (e = /* @__PURE__ */ new Set(), d.set(b, e));
        e.has(c) || (e.add(c), a = Ti.bind(null, a, b, c), b.then(a, a));
      }
      __name(Si, "Si");
      function Ui(a) {
        do {
          var b;
          if (b = 13 === a.tag) b = a.memoizedState, b = null !== b ? null !== b.dehydrated ? true : false : true;
          if (b) return a;
          a = a.return;
        } while (null !== a);
        return null;
      }
      __name(Ui, "Ui");
      function Vi(a, b, c, d, e) {
        if (0 === (a.mode & 1)) return a === b ? a.flags |= 65536 : (a.flags |= 128, c.flags |= 131072, c.flags &= -52805, 1 === c.tag && (null === c.alternate ? c.tag = 17 : (b = mh(-1, 1), b.tag = 2, nh(c, b, 1))), c.lanes |= 1), a;
        a.flags |= 65536;
        a.lanes = e;
        return a;
      }
      __name(Vi, "Vi");
      var Wi = ua.ReactCurrentOwner;
      var dh = false;
      function Xi(a, b, c, d) {
        b.child = null === a ? Vg(b, null, c, d) : Ug(b, a.child, c, d);
      }
      __name(Xi, "Xi");
      function Yi(a, b, c, d, e) {
        c = c.render;
        var f = b.ref;
        ch(b, e);
        d = Nh(a, b, c, d, f, e);
        c = Sh();
        if (null !== a && !dh) return b.updateQueue = a.updateQueue, b.flags &= -2053, a.lanes &= ~e, Zi(a, b, e);
        I && c && vg(b);
        b.flags |= 1;
        Xi(a, b, d, e);
        return b.child;
      }
      __name(Yi, "Yi");
      function $i(a, b, c, d, e) {
        if (null === a) {
          var f = c.type;
          if ("function" === typeof f && !aj(f) && void 0 === f.defaultProps && null === c.compare && void 0 === c.defaultProps) return b.tag = 15, b.type = f, bj(a, b, f, d, e);
          a = Rg(c.type, null, d, b, b.mode, e);
          a.ref = b.ref;
          a.return = b;
          return b.child = a;
        }
        f = a.child;
        if (0 === (a.lanes & e)) {
          var g = f.memoizedProps;
          c = c.compare;
          c = null !== c ? c : Ie;
          if (c(g, d) && a.ref === b.ref) return Zi(a, b, e);
        }
        b.flags |= 1;
        a = Pg(f, d);
        a.ref = b.ref;
        a.return = b;
        return b.child = a;
      }
      __name($i, "$i");
      function bj(a, b, c, d, e) {
        if (null !== a) {
          var f = a.memoizedProps;
          if (Ie(f, d) && a.ref === b.ref) if (dh = false, b.pendingProps = d = f, 0 !== (a.lanes & e)) 0 !== (a.flags & 131072) && (dh = true);
          else return b.lanes = a.lanes, Zi(a, b, e);
        }
        return cj(a, b, c, d, e);
      }
      __name(bj, "bj");
      function dj(a, b, c) {
        var d = b.pendingProps, e = d.children, f = null !== a ? a.memoizedState : null;
        if ("hidden" === d.mode) if (0 === (b.mode & 1)) b.memoizedState = { baseLanes: 0, cachePool: null, transitions: null }, G(ej, fj), fj |= c;
        else {
          if (0 === (c & 1073741824)) return a = null !== f ? f.baseLanes | c : c, b.lanes = b.childLanes = 1073741824, b.memoizedState = { baseLanes: a, cachePool: null, transitions: null }, b.updateQueue = null, G(ej, fj), fj |= a, null;
          b.memoizedState = { baseLanes: 0, cachePool: null, transitions: null };
          d = null !== f ? f.baseLanes : c;
          G(ej, fj);
          fj |= d;
        }
        else null !== f ? (d = f.baseLanes | c, b.memoizedState = null) : d = c, G(ej, fj), fj |= d;
        Xi(a, b, e, c);
        return b.child;
      }
      __name(dj, "dj");
      function gj(a, b) {
        var c = b.ref;
        if (null === a && null !== c || null !== a && a.ref !== c) b.flags |= 512, b.flags |= 2097152;
      }
      __name(gj, "gj");
      function cj(a, b, c, d, e) {
        var f = Zf(c) ? Xf : H.current;
        f = Yf(b, f);
        ch(b, e);
        c = Nh(a, b, c, d, f, e);
        d = Sh();
        if (null !== a && !dh) return b.updateQueue = a.updateQueue, b.flags &= -2053, a.lanes &= ~e, Zi(a, b, e);
        I && d && vg(b);
        b.flags |= 1;
        Xi(a, b, c, e);
        return b.child;
      }
      __name(cj, "cj");
      function hj(a, b, c, d, e) {
        if (Zf(c)) {
          var f = true;
          cg(b);
        } else f = false;
        ch(b, e);
        if (null === b.stateNode) ij(a, b), Gi(b, c, d), Ii(b, c, d, e), d = true;
        else if (null === a) {
          var g = b.stateNode, h = b.memoizedProps;
          g.props = h;
          var k = g.context, l = c.contextType;
          "object" === typeof l && null !== l ? l = eh(l) : (l = Zf(c) ? Xf : H.current, l = Yf(b, l));
          var m = c.getDerivedStateFromProps, q = "function" === typeof m || "function" === typeof g.getSnapshotBeforeUpdate;
          q || "function" !== typeof g.UNSAFE_componentWillReceiveProps && "function" !== typeof g.componentWillReceiveProps || (h !== d || k !== l) && Hi(b, g, d, l);
          jh = false;
          var r = b.memoizedState;
          g.state = r;
          qh(b, d, g, e);
          k = b.memoizedState;
          h !== d || r !== k || Wf.current || jh ? ("function" === typeof m && (Di(b, c, m, d), k = b.memoizedState), (h = jh || Fi(b, c, h, d, r, k, l)) ? (q || "function" !== typeof g.UNSAFE_componentWillMount && "function" !== typeof g.componentWillMount || ("function" === typeof g.componentWillMount && g.componentWillMount(), "function" === typeof g.UNSAFE_componentWillMount && g.UNSAFE_componentWillMount()), "function" === typeof g.componentDidMount && (b.flags |= 4194308)) : ("function" === typeof g.componentDidMount && (b.flags |= 4194308), b.memoizedProps = d, b.memoizedState = k), g.props = d, g.state = k, g.context = l, d = h) : ("function" === typeof g.componentDidMount && (b.flags |= 4194308), d = false);
        } else {
          g = b.stateNode;
          lh(a, b);
          h = b.memoizedProps;
          l = b.type === b.elementType ? h : Ci(b.type, h);
          g.props = l;
          q = b.pendingProps;
          r = g.context;
          k = c.contextType;
          "object" === typeof k && null !== k ? k = eh(k) : (k = Zf(c) ? Xf : H.current, k = Yf(b, k));
          var y = c.getDerivedStateFromProps;
          (m = "function" === typeof y || "function" === typeof g.getSnapshotBeforeUpdate) || "function" !== typeof g.UNSAFE_componentWillReceiveProps && "function" !== typeof g.componentWillReceiveProps || (h !== q || r !== k) && Hi(b, g, d, k);
          jh = false;
          r = b.memoizedState;
          g.state = r;
          qh(b, d, g, e);
          var n = b.memoizedState;
          h !== q || r !== n || Wf.current || jh ? ("function" === typeof y && (Di(b, c, y, d), n = b.memoizedState), (l = jh || Fi(b, c, l, d, r, n, k) || false) ? (m || "function" !== typeof g.UNSAFE_componentWillUpdate && "function" !== typeof g.componentWillUpdate || ("function" === typeof g.componentWillUpdate && g.componentWillUpdate(d, n, k), "function" === typeof g.UNSAFE_componentWillUpdate && g.UNSAFE_componentWillUpdate(d, n, k)), "function" === typeof g.componentDidUpdate && (b.flags |= 4), "function" === typeof g.getSnapshotBeforeUpdate && (b.flags |= 1024)) : ("function" !== typeof g.componentDidUpdate || h === a.memoizedProps && r === a.memoizedState || (b.flags |= 4), "function" !== typeof g.getSnapshotBeforeUpdate || h === a.memoizedProps && r === a.memoizedState || (b.flags |= 1024), b.memoizedProps = d, b.memoizedState = n), g.props = d, g.state = n, g.context = k, d = l) : ("function" !== typeof g.componentDidUpdate || h === a.memoizedProps && r === a.memoizedState || (b.flags |= 4), "function" !== typeof g.getSnapshotBeforeUpdate || h === a.memoizedProps && r === a.memoizedState || (b.flags |= 1024), d = false);
        }
        return jj(a, b, c, d, f, e);
      }
      __name(hj, "hj");
      function jj(a, b, c, d, e, f) {
        gj(a, b);
        var g = 0 !== (b.flags & 128);
        if (!d && !g) return e && dg(b, c, false), Zi(a, b, f);
        d = b.stateNode;
        Wi.current = b;
        var h = g && "function" !== typeof c.getDerivedStateFromError ? null : d.render();
        b.flags |= 1;
        null !== a && g ? (b.child = Ug(b, a.child, null, f), b.child = Ug(b, null, h, f)) : Xi(a, b, h, f);
        b.memoizedState = d.state;
        e && dg(b, c, true);
        return b.child;
      }
      __name(jj, "jj");
      function kj(a) {
        var b = a.stateNode;
        b.pendingContext ? ag(a, b.pendingContext, b.pendingContext !== b.context) : b.context && ag(a, b.context, false);
        yh(a, b.containerInfo);
      }
      __name(kj, "kj");
      function lj(a, b, c, d, e) {
        Ig();
        Jg(e);
        b.flags |= 256;
        Xi(a, b, c, d);
        return b.child;
      }
      __name(lj, "lj");
      var mj = { dehydrated: null, treeContext: null, retryLane: 0 };
      function nj(a) {
        return { baseLanes: a, cachePool: null, transitions: null };
      }
      __name(nj, "nj");
      function oj(a, b, c) {
        var d = b.pendingProps, e = L.current, f = false, g = 0 !== (b.flags & 128), h;
        (h = g) || (h = null !== a && null === a.memoizedState ? false : 0 !== (e & 2));
        if (h) f = true, b.flags &= -129;
        else if (null === a || null !== a.memoizedState) e |= 1;
        G(L, e & 1);
        if (null === a) {
          Eg(b);
          a = b.memoizedState;
          if (null !== a && (a = a.dehydrated, null !== a)) return 0 === (b.mode & 1) ? b.lanes = 1 : "$!" === a.data ? b.lanes = 8 : b.lanes = 1073741824, null;
          g = d.children;
          a = d.fallback;
          return f ? (d = b.mode, f = b.child, g = { mode: "hidden", children: g }, 0 === (d & 1) && null !== f ? (f.childLanes = 0, f.pendingProps = g) : f = pj(g, d, 0, null), a = Tg(a, d, c, null), f.return = b, a.return = b, f.sibling = a, b.child = f, b.child.memoizedState = nj(c), b.memoizedState = mj, a) : qj(b, g);
        }
        e = a.memoizedState;
        if (null !== e && (h = e.dehydrated, null !== h)) return rj(a, b, g, d, h, e, c);
        if (f) {
          f = d.fallback;
          g = b.mode;
          e = a.child;
          h = e.sibling;
          var k = { mode: "hidden", children: d.children };
          0 === (g & 1) && b.child !== e ? (d = b.child, d.childLanes = 0, d.pendingProps = k, b.deletions = null) : (d = Pg(e, k), d.subtreeFlags = e.subtreeFlags & 14680064);
          null !== h ? f = Pg(h, f) : (f = Tg(f, g, c, null), f.flags |= 2);
          f.return = b;
          d.return = b;
          d.sibling = f;
          b.child = d;
          d = f;
          f = b.child;
          g = a.child.memoizedState;
          g = null === g ? nj(c) : { baseLanes: g.baseLanes | c, cachePool: null, transitions: g.transitions };
          f.memoizedState = g;
          f.childLanes = a.childLanes & ~c;
          b.memoizedState = mj;
          return d;
        }
        f = a.child;
        a = f.sibling;
        d = Pg(f, { mode: "visible", children: d.children });
        0 === (b.mode & 1) && (d.lanes = c);
        d.return = b;
        d.sibling = null;
        null !== a && (c = b.deletions, null === c ? (b.deletions = [a], b.flags |= 16) : c.push(a));
        b.child = d;
        b.memoizedState = null;
        return d;
      }
      __name(oj, "oj");
      function qj(a, b) {
        b = pj({ mode: "visible", children: b }, a.mode, 0, null);
        b.return = a;
        return a.child = b;
      }
      __name(qj, "qj");
      function sj(a, b, c, d) {
        null !== d && Jg(d);
        Ug(b, a.child, null, c);
        a = qj(b, b.pendingProps.children);
        a.flags |= 2;
        b.memoizedState = null;
        return a;
      }
      __name(sj, "sj");
      function rj(a, b, c, d, e, f, g) {
        if (c) {
          if (b.flags & 256) return b.flags &= -257, d = Ki(Error(p(422))), sj(a, b, g, d);
          if (null !== b.memoizedState) return b.child = a.child, b.flags |= 128, null;
          f = d.fallback;
          e = b.mode;
          d = pj({ mode: "visible", children: d.children }, e, 0, null);
          f = Tg(f, e, g, null);
          f.flags |= 2;
          d.return = b;
          f.return = b;
          d.sibling = f;
          b.child = d;
          0 !== (b.mode & 1) && Ug(b, a.child, null, g);
          b.child.memoizedState = nj(g);
          b.memoizedState = mj;
          return f;
        }
        if (0 === (b.mode & 1)) return sj(a, b, g, null);
        if ("$!" === e.data) {
          d = e.nextSibling && e.nextSibling.dataset;
          if (d) var h = d.dgst;
          d = h;
          f = Error(p(419));
          d = Ki(f, d, void 0);
          return sj(a, b, g, d);
        }
        h = 0 !== (g & a.childLanes);
        if (dh || h) {
          d = Q;
          if (null !== d) {
            switch (g & -g) {
              case 4:
                e = 2;
                break;
              case 16:
                e = 8;
                break;
              case 64:
              case 128:
              case 256:
              case 512:
              case 1024:
              case 2048:
              case 4096:
              case 8192:
              case 16384:
              case 32768:
              case 65536:
              case 131072:
              case 262144:
              case 524288:
              case 1048576:
              case 2097152:
              case 4194304:
              case 8388608:
              case 16777216:
              case 33554432:
              case 67108864:
                e = 32;
                break;
              case 536870912:
                e = 268435456;
                break;
              default:
                e = 0;
            }
            e = 0 !== (e & (d.suspendedLanes | g)) ? 0 : e;
            0 !== e && e !== f.retryLane && (f.retryLane = e, ih(a, e), gi(d, a, e, -1));
          }
          tj();
          d = Ki(Error(p(421)));
          return sj(a, b, g, d);
        }
        if ("$?" === e.data) return b.flags |= 128, b.child = a.child, b = uj.bind(null, a), e._reactRetry = b, null;
        a = f.treeContext;
        yg = Lf(e.nextSibling);
        xg = b;
        I = true;
        zg = null;
        null !== a && (og[pg++] = rg, og[pg++] = sg, og[pg++] = qg, rg = a.id, sg = a.overflow, qg = b);
        b = qj(b, d.children);
        b.flags |= 4096;
        return b;
      }
      __name(rj, "rj");
      function vj(a, b, c) {
        a.lanes |= b;
        var d = a.alternate;
        null !== d && (d.lanes |= b);
        bh(a.return, b, c);
      }
      __name(vj, "vj");
      function wj(a, b, c, d, e) {
        var f = a.memoizedState;
        null === f ? a.memoizedState = { isBackwards: b, rendering: null, renderingStartTime: 0, last: d, tail: c, tailMode: e } : (f.isBackwards = b, f.rendering = null, f.renderingStartTime = 0, f.last = d, f.tail = c, f.tailMode = e);
      }
      __name(wj, "wj");
      function xj(a, b, c) {
        var d = b.pendingProps, e = d.revealOrder, f = d.tail;
        Xi(a, b, d.children, c);
        d = L.current;
        if (0 !== (d & 2)) d = d & 1 | 2, b.flags |= 128;
        else {
          if (null !== a && 0 !== (a.flags & 128)) a: for (a = b.child; null !== a; ) {
            if (13 === a.tag) null !== a.memoizedState && vj(a, c, b);
            else if (19 === a.tag) vj(a, c, b);
            else if (null !== a.child) {
              a.child.return = a;
              a = a.child;
              continue;
            }
            if (a === b) break a;
            for (; null === a.sibling; ) {
              if (null === a.return || a.return === b) break a;
              a = a.return;
            }
            a.sibling.return = a.return;
            a = a.sibling;
          }
          d &= 1;
        }
        G(L, d);
        if (0 === (b.mode & 1)) b.memoizedState = null;
        else switch (e) {
          case "forwards":
            c = b.child;
            for (e = null; null !== c; ) a = c.alternate, null !== a && null === Ch(a) && (e = c), c = c.sibling;
            c = e;
            null === c ? (e = b.child, b.child = null) : (e = c.sibling, c.sibling = null);
            wj(b, false, e, c, f);
            break;
          case "backwards":
            c = null;
            e = b.child;
            for (b.child = null; null !== e; ) {
              a = e.alternate;
              if (null !== a && null === Ch(a)) {
                b.child = e;
                break;
              }
              a = e.sibling;
              e.sibling = c;
              c = e;
              e = a;
            }
            wj(b, true, c, null, f);
            break;
          case "together":
            wj(b, false, null, null, void 0);
            break;
          default:
            b.memoizedState = null;
        }
        return b.child;
      }
      __name(xj, "xj");
      function ij(a, b) {
        0 === (b.mode & 1) && null !== a && (a.alternate = null, b.alternate = null, b.flags |= 2);
      }
      __name(ij, "ij");
      function Zi(a, b, c) {
        null !== a && (b.dependencies = a.dependencies);
        rh |= b.lanes;
        if (0 === (c & b.childLanes)) return null;
        if (null !== a && b.child !== a.child) throw Error(p(153));
        if (null !== b.child) {
          a = b.child;
          c = Pg(a, a.pendingProps);
          b.child = c;
          for (c.return = b; null !== a.sibling; ) a = a.sibling, c = c.sibling = Pg(a, a.pendingProps), c.return = b;
          c.sibling = null;
        }
        return b.child;
      }
      __name(Zi, "Zi");
      function yj(a, b, c) {
        switch (b.tag) {
          case 3:
            kj(b);
            Ig();
            break;
          case 5:
            Ah(b);
            break;
          case 1:
            Zf(b.type) && cg(b);
            break;
          case 4:
            yh(b, b.stateNode.containerInfo);
            break;
          case 10:
            var d = b.type._context, e = b.memoizedProps.value;
            G(Wg, d._currentValue);
            d._currentValue = e;
            break;
          case 13:
            d = b.memoizedState;
            if (null !== d) {
              if (null !== d.dehydrated) return G(L, L.current & 1), b.flags |= 128, null;
              if (0 !== (c & b.child.childLanes)) return oj(a, b, c);
              G(L, L.current & 1);
              a = Zi(a, b, c);
              return null !== a ? a.sibling : null;
            }
            G(L, L.current & 1);
            break;
          case 19:
            d = 0 !== (c & b.childLanes);
            if (0 !== (a.flags & 128)) {
              if (d) return xj(a, b, c);
              b.flags |= 128;
            }
            e = b.memoizedState;
            null !== e && (e.rendering = null, e.tail = null, e.lastEffect = null);
            G(L, L.current);
            if (d) break;
            else return null;
          case 22:
          case 23:
            return b.lanes = 0, dj(a, b, c);
        }
        return Zi(a, b, c);
      }
      __name(yj, "yj");
      var zj;
      var Aj;
      var Bj;
      var Cj;
      zj = /* @__PURE__ */ __name(function(a, b) {
        for (var c = b.child; null !== c; ) {
          if (5 === c.tag || 6 === c.tag) a.appendChild(c.stateNode);
          else if (4 !== c.tag && null !== c.child) {
            c.child.return = c;
            c = c.child;
            continue;
          }
          if (c === b) break;
          for (; null === c.sibling; ) {
            if (null === c.return || c.return === b) return;
            c = c.return;
          }
          c.sibling.return = c.return;
          c = c.sibling;
        }
      }, "zj");
      Aj = /* @__PURE__ */ __name(function() {
      }, "Aj");
      Bj = /* @__PURE__ */ __name(function(a, b, c, d) {
        var e = a.memoizedProps;
        if (e !== d) {
          a = b.stateNode;
          xh(uh.current);
          var f = null;
          switch (c) {
            case "input":
              e = Ya(a, e);
              d = Ya(a, d);
              f = [];
              break;
            case "select":
              e = A({}, e, { value: void 0 });
              d = A({}, d, { value: void 0 });
              f = [];
              break;
            case "textarea":
              e = gb(a, e);
              d = gb(a, d);
              f = [];
              break;
            default:
              "function" !== typeof e.onClick && "function" === typeof d.onClick && (a.onclick = Bf);
          }
          ub(c, d);
          var g;
          c = null;
          for (l in e) if (!d.hasOwnProperty(l) && e.hasOwnProperty(l) && null != e[l]) if ("style" === l) {
            var h = e[l];
            for (g in h) h.hasOwnProperty(g) && (c || (c = {}), c[g] = "");
          } else "dangerouslySetInnerHTML" !== l && "children" !== l && "suppressContentEditableWarning" !== l && "suppressHydrationWarning" !== l && "autoFocus" !== l && (ea.hasOwnProperty(l) ? f || (f = []) : (f = f || []).push(l, null));
          for (l in d) {
            var k = d[l];
            h = null != e ? e[l] : void 0;
            if (d.hasOwnProperty(l) && k !== h && (null != k || null != h)) if ("style" === l) if (h) {
              for (g in h) !h.hasOwnProperty(g) || k && k.hasOwnProperty(g) || (c || (c = {}), c[g] = "");
              for (g in k) k.hasOwnProperty(g) && h[g] !== k[g] && (c || (c = {}), c[g] = k[g]);
            } else c || (f || (f = []), f.push(
              l,
              c
            )), c = k;
            else "dangerouslySetInnerHTML" === l ? (k = k ? k.__html : void 0, h = h ? h.__html : void 0, null != k && h !== k && (f = f || []).push(l, k)) : "children" === l ? "string" !== typeof k && "number" !== typeof k || (f = f || []).push(l, "" + k) : "suppressContentEditableWarning" !== l && "suppressHydrationWarning" !== l && (ea.hasOwnProperty(l) ? (null != k && "onScroll" === l && D("scroll", a), f || h === k || (f = [])) : (f = f || []).push(l, k));
          }
          c && (f = f || []).push("style", c);
          var l = f;
          if (b.updateQueue = l) b.flags |= 4;
        }
      }, "Bj");
      Cj = /* @__PURE__ */ __name(function(a, b, c, d) {
        c !== d && (b.flags |= 4);
      }, "Cj");
      function Dj(a, b) {
        if (!I) switch (a.tailMode) {
          case "hidden":
            b = a.tail;
            for (var c = null; null !== b; ) null !== b.alternate && (c = b), b = b.sibling;
            null === c ? a.tail = null : c.sibling = null;
            break;
          case "collapsed":
            c = a.tail;
            for (var d = null; null !== c; ) null !== c.alternate && (d = c), c = c.sibling;
            null === d ? b || null === a.tail ? a.tail = null : a.tail.sibling = null : d.sibling = null;
        }
      }
      __name(Dj, "Dj");
      function S(a) {
        var b = null !== a.alternate && a.alternate.child === a.child, c = 0, d = 0;
        if (b) for (var e = a.child; null !== e; ) c |= e.lanes | e.childLanes, d |= e.subtreeFlags & 14680064, d |= e.flags & 14680064, e.return = a, e = e.sibling;
        else for (e = a.child; null !== e; ) c |= e.lanes | e.childLanes, d |= e.subtreeFlags, d |= e.flags, e.return = a, e = e.sibling;
        a.subtreeFlags |= d;
        a.childLanes = c;
        return b;
      }
      __name(S, "S");
      function Ej(a, b, c) {
        var d = b.pendingProps;
        wg(b);
        switch (b.tag) {
          case 2:
          case 16:
          case 15:
          case 0:
          case 11:
          case 7:
          case 8:
          case 12:
          case 9:
          case 14:
            return S(b), null;
          case 1:
            return Zf(b.type) && $f(), S(b), null;
          case 3:
            d = b.stateNode;
            zh();
            E(Wf);
            E(H);
            Eh();
            d.pendingContext && (d.context = d.pendingContext, d.pendingContext = null);
            if (null === a || null === a.child) Gg(b) ? b.flags |= 4 : null === a || a.memoizedState.isDehydrated && 0 === (b.flags & 256) || (b.flags |= 1024, null !== zg && (Fj(zg), zg = null));
            Aj(a, b);
            S(b);
            return null;
          case 5:
            Bh(b);
            var e = xh(wh.current);
            c = b.type;
            if (null !== a && null != b.stateNode) Bj(a, b, c, d, e), a.ref !== b.ref && (b.flags |= 512, b.flags |= 2097152);
            else {
              if (!d) {
                if (null === b.stateNode) throw Error(p(166));
                S(b);
                return null;
              }
              a = xh(uh.current);
              if (Gg(b)) {
                d = b.stateNode;
                c = b.type;
                var f = b.memoizedProps;
                d[Of] = b;
                d[Pf] = f;
                a = 0 !== (b.mode & 1);
                switch (c) {
                  case "dialog":
                    D("cancel", d);
                    D("close", d);
                    break;
                  case "iframe":
                  case "object":
                  case "embed":
                    D("load", d);
                    break;
                  case "video":
                  case "audio":
                    for (e = 0; e < lf.length; e++) D(lf[e], d);
                    break;
                  case "source":
                    D("error", d);
                    break;
                  case "img":
                  case "image":
                  case "link":
                    D(
                      "error",
                      d
                    );
                    D("load", d);
                    break;
                  case "details":
                    D("toggle", d);
                    break;
                  case "input":
                    Za(d, f);
                    D("invalid", d);
                    break;
                  case "select":
                    d._wrapperState = { wasMultiple: !!f.multiple };
                    D("invalid", d);
                    break;
                  case "textarea":
                    hb(d, f), D("invalid", d);
                }
                ub(c, f);
                e = null;
                for (var g in f) if (f.hasOwnProperty(g)) {
                  var h = f[g];
                  "children" === g ? "string" === typeof h ? d.textContent !== h && (true !== f.suppressHydrationWarning && Af(d.textContent, h, a), e = ["children", h]) : "number" === typeof h && d.textContent !== "" + h && (true !== f.suppressHydrationWarning && Af(
                    d.textContent,
                    h,
                    a
                  ), e = ["children", "" + h]) : ea.hasOwnProperty(g) && null != h && "onScroll" === g && D("scroll", d);
                }
                switch (c) {
                  case "input":
                    Va(d);
                    db(d, f, true);
                    break;
                  case "textarea":
                    Va(d);
                    jb(d);
                    break;
                  case "select":
                  case "option":
                    break;
                  default:
                    "function" === typeof f.onClick && (d.onclick = Bf);
                }
                d = e;
                b.updateQueue = d;
                null !== d && (b.flags |= 4);
              } else {
                g = 9 === e.nodeType ? e : e.ownerDocument;
                "http://www.w3.org/1999/xhtml" === a && (a = kb(c));
                "http://www.w3.org/1999/xhtml" === a ? "script" === c ? (a = g.createElement("div"), a.innerHTML = "<script><\/script>", a = a.removeChild(a.firstChild)) : "string" === typeof d.is ? a = g.createElement(c, { is: d.is }) : (a = g.createElement(c), "select" === c && (g = a, d.multiple ? g.multiple = true : d.size && (g.size = d.size))) : a = g.createElementNS(a, c);
                a[Of] = b;
                a[Pf] = d;
                zj(a, b, false, false);
                b.stateNode = a;
                a: {
                  g = vb(c, d);
                  switch (c) {
                    case "dialog":
                      D("cancel", a);
                      D("close", a);
                      e = d;
                      break;
                    case "iframe":
                    case "object":
                    case "embed":
                      D("load", a);
                      e = d;
                      break;
                    case "video":
                    case "audio":
                      for (e = 0; e < lf.length; e++) D(lf[e], a);
                      e = d;
                      break;
                    case "source":
                      D("error", a);
                      e = d;
                      break;
                    case "img":
                    case "image":
                    case "link":
                      D(
                        "error",
                        a
                      );
                      D("load", a);
                      e = d;
                      break;
                    case "details":
                      D("toggle", a);
                      e = d;
                      break;
                    case "input":
                      Za(a, d);
                      e = Ya(a, d);
                      D("invalid", a);
                      break;
                    case "option":
                      e = d;
                      break;
                    case "select":
                      a._wrapperState = { wasMultiple: !!d.multiple };
                      e = A({}, d, { value: void 0 });
                      D("invalid", a);
                      break;
                    case "textarea":
                      hb(a, d);
                      e = gb(a, d);
                      D("invalid", a);
                      break;
                    default:
                      e = d;
                  }
                  ub(c, e);
                  h = e;
                  for (f in h) if (h.hasOwnProperty(f)) {
                    var k = h[f];
                    "style" === f ? sb(a, k) : "dangerouslySetInnerHTML" === f ? (k = k ? k.__html : void 0, null != k && nb(a, k)) : "children" === f ? "string" === typeof k ? ("textarea" !== c || "" !== k) && ob(a, k) : "number" === typeof k && ob(a, "" + k) : "suppressContentEditableWarning" !== f && "suppressHydrationWarning" !== f && "autoFocus" !== f && (ea.hasOwnProperty(f) ? null != k && "onScroll" === f && D("scroll", a) : null != k && ta(a, f, k, g));
                  }
                  switch (c) {
                    case "input":
                      Va(a);
                      db(a, d, false);
                      break;
                    case "textarea":
                      Va(a);
                      jb(a);
                      break;
                    case "option":
                      null != d.value && a.setAttribute("value", "" + Sa(d.value));
                      break;
                    case "select":
                      a.multiple = !!d.multiple;
                      f = d.value;
                      null != f ? fb(a, !!d.multiple, f, false) : null != d.defaultValue && fb(
                        a,
                        !!d.multiple,
                        d.defaultValue,
                        true
                      );
                      break;
                    default:
                      "function" === typeof e.onClick && (a.onclick = Bf);
                  }
                  switch (c) {
                    case "button":
                    case "input":
                    case "select":
                    case "textarea":
                      d = !!d.autoFocus;
                      break a;
                    case "img":
                      d = true;
                      break a;
                    default:
                      d = false;
                  }
                }
                d && (b.flags |= 4);
              }
              null !== b.ref && (b.flags |= 512, b.flags |= 2097152);
            }
            S(b);
            return null;
          case 6:
            if (a && null != b.stateNode) Cj(a, b, a.memoizedProps, d);
            else {
              if ("string" !== typeof d && null === b.stateNode) throw Error(p(166));
              c = xh(wh.current);
              xh(uh.current);
              if (Gg(b)) {
                d = b.stateNode;
                c = b.memoizedProps;
                d[Of] = b;
                if (f = d.nodeValue !== c) {
                  if (a = xg, null !== a) switch (a.tag) {
                    case 3:
                      Af(d.nodeValue, c, 0 !== (a.mode & 1));
                      break;
                    case 5:
                      true !== a.memoizedProps.suppressHydrationWarning && Af(d.nodeValue, c, 0 !== (a.mode & 1));
                  }
                }
                f && (b.flags |= 4);
              } else d = (9 === c.nodeType ? c : c.ownerDocument).createTextNode(d), d[Of] = b, b.stateNode = d;
            }
            S(b);
            return null;
          case 13:
            E(L);
            d = b.memoizedState;
            if (null === a || null !== a.memoizedState && null !== a.memoizedState.dehydrated) {
              if (I && null !== yg && 0 !== (b.mode & 1) && 0 === (b.flags & 128)) Hg(), Ig(), b.flags |= 98560, f = false;
              else if (f = Gg(b), null !== d && null !== d.dehydrated) {
                if (null === a) {
                  if (!f) throw Error(p(318));
                  f = b.memoizedState;
                  f = null !== f ? f.dehydrated : null;
                  if (!f) throw Error(p(317));
                  f[Of] = b;
                } else Ig(), 0 === (b.flags & 128) && (b.memoizedState = null), b.flags |= 4;
                S(b);
                f = false;
              } else null !== zg && (Fj(zg), zg = null), f = true;
              if (!f) return b.flags & 65536 ? b : null;
            }
            if (0 !== (b.flags & 128)) return b.lanes = c, b;
            d = null !== d;
            d !== (null !== a && null !== a.memoizedState) && d && (b.child.flags |= 8192, 0 !== (b.mode & 1) && (null === a || 0 !== (L.current & 1) ? 0 === T && (T = 3) : tj()));
            null !== b.updateQueue && (b.flags |= 4);
            S(b);
            return null;
          case 4:
            return zh(), Aj(a, b), null === a && sf(b.stateNode.containerInfo), S(b), null;
          case 10:
            return ah(b.type._context), S(b), null;
          case 17:
            return Zf(b.type) && $f(), S(b), null;
          case 19:
            E(L);
            f = b.memoizedState;
            if (null === f) return S(b), null;
            d = 0 !== (b.flags & 128);
            g = f.rendering;
            if (null === g) if (d) Dj(f, false);
            else {
              if (0 !== T || null !== a && 0 !== (a.flags & 128)) for (a = b.child; null !== a; ) {
                g = Ch(a);
                if (null !== g) {
                  b.flags |= 128;
                  Dj(f, false);
                  d = g.updateQueue;
                  null !== d && (b.updateQueue = d, b.flags |= 4);
                  b.subtreeFlags = 0;
                  d = c;
                  for (c = b.child; null !== c; ) f = c, a = d, f.flags &= 14680066, g = f.alternate, null === g ? (f.childLanes = 0, f.lanes = a, f.child = null, f.subtreeFlags = 0, f.memoizedProps = null, f.memoizedState = null, f.updateQueue = null, f.dependencies = null, f.stateNode = null) : (f.childLanes = g.childLanes, f.lanes = g.lanes, f.child = g.child, f.subtreeFlags = 0, f.deletions = null, f.memoizedProps = g.memoizedProps, f.memoizedState = g.memoizedState, f.updateQueue = g.updateQueue, f.type = g.type, a = g.dependencies, f.dependencies = null === a ? null : { lanes: a.lanes, firstContext: a.firstContext }), c = c.sibling;
                  G(L, L.current & 1 | 2);
                  return b.child;
                }
                a = a.sibling;
              }
              null !== f.tail && B() > Gj && (b.flags |= 128, d = true, Dj(f, false), b.lanes = 4194304);
            }
            else {
              if (!d) if (a = Ch(g), null !== a) {
                if (b.flags |= 128, d = true, c = a.updateQueue, null !== c && (b.updateQueue = c, b.flags |= 4), Dj(f, true), null === f.tail && "hidden" === f.tailMode && !g.alternate && !I) return S(b), null;
              } else 2 * B() - f.renderingStartTime > Gj && 1073741824 !== c && (b.flags |= 128, d = true, Dj(f, false), b.lanes = 4194304);
              f.isBackwards ? (g.sibling = b.child, b.child = g) : (c = f.last, null !== c ? c.sibling = g : b.child = g, f.last = g);
            }
            if (null !== f.tail) return b = f.tail, f.rendering = b, f.tail = b.sibling, f.renderingStartTime = B(), b.sibling = null, c = L.current, G(L, d ? c & 1 | 2 : c & 1), b;
            S(b);
            return null;
          case 22:
          case 23:
            return Hj(), d = null !== b.memoizedState, null !== a && null !== a.memoizedState !== d && (b.flags |= 8192), d && 0 !== (b.mode & 1) ? 0 !== (fj & 1073741824) && (S(b), b.subtreeFlags & 6 && (b.flags |= 8192)) : S(b), null;
          case 24:
            return null;
          case 25:
            return null;
        }
        throw Error(p(156, b.tag));
      }
      __name(Ej, "Ej");
      function Ij(a, b) {
        wg(b);
        switch (b.tag) {
          case 1:
            return Zf(b.type) && $f(), a = b.flags, a & 65536 ? (b.flags = a & -65537 | 128, b) : null;
          case 3:
            return zh(), E(Wf), E(H), Eh(), a = b.flags, 0 !== (a & 65536) && 0 === (a & 128) ? (b.flags = a & -65537 | 128, b) : null;
          case 5:
            return Bh(b), null;
          case 13:
            E(L);
            a = b.memoizedState;
            if (null !== a && null !== a.dehydrated) {
              if (null === b.alternate) throw Error(p(340));
              Ig();
            }
            a = b.flags;
            return a & 65536 ? (b.flags = a & -65537 | 128, b) : null;
          case 19:
            return E(L), null;
          case 4:
            return zh(), null;
          case 10:
            return ah(b.type._context), null;
          case 22:
          case 23:
            return Hj(), null;
          case 24:
            return null;
          default:
            return null;
        }
      }
      __name(Ij, "Ij");
      var Jj = false;
      var U = false;
      var Kj = "function" === typeof WeakSet ? WeakSet : Set;
      var V = null;
      function Lj(a, b) {
        var c = a.ref;
        if (null !== c) if ("function" === typeof c) try {
          c(null);
        } catch (d) {
          W(a, b, d);
        }
        else c.current = null;
      }
      __name(Lj, "Lj");
      function Mj(a, b, c) {
        try {
          c();
        } catch (d) {
          W(a, b, d);
        }
      }
      __name(Mj, "Mj");
      var Nj = false;
      function Oj(a, b) {
        Cf = dd;
        a = Me();
        if (Ne(a)) {
          if ("selectionStart" in a) var c = { start: a.selectionStart, end: a.selectionEnd };
          else a: {
            c = (c = a.ownerDocument) && c.defaultView || window;
            var d = c.getSelection && c.getSelection();
            if (d && 0 !== d.rangeCount) {
              c = d.anchorNode;
              var e = d.anchorOffset, f = d.focusNode;
              d = d.focusOffset;
              try {
                c.nodeType, f.nodeType;
              } catch (F) {
                c = null;
                break a;
              }
              var g = 0, h = -1, k = -1, l = 0, m = 0, q = a, r = null;
              b: for (; ; ) {
                for (var y; ; ) {
                  q !== c || 0 !== e && 3 !== q.nodeType || (h = g + e);
                  q !== f || 0 !== d && 3 !== q.nodeType || (k = g + d);
                  3 === q.nodeType && (g += q.nodeValue.length);
                  if (null === (y = q.firstChild)) break;
                  r = q;
                  q = y;
                }
                for (; ; ) {
                  if (q === a) break b;
                  r === c && ++l === e && (h = g);
                  r === f && ++m === d && (k = g);
                  if (null !== (y = q.nextSibling)) break;
                  q = r;
                  r = q.parentNode;
                }
                q = y;
              }
              c = -1 === h || -1 === k ? null : { start: h, end: k };
            } else c = null;
          }
          c = c || { start: 0, end: 0 };
        } else c = null;
        Df = { focusedElem: a, selectionRange: c };
        dd = false;
        for (V = b; null !== V; ) if (b = V, a = b.child, 0 !== (b.subtreeFlags & 1028) && null !== a) a.return = b, V = a;
        else for (; null !== V; ) {
          b = V;
          try {
            var n = b.alternate;
            if (0 !== (b.flags & 1024)) switch (b.tag) {
              case 0:
              case 11:
              case 15:
                break;
              case 1:
                if (null !== n) {
                  var t = n.memoizedProps, J = n.memoizedState, x = b.stateNode, w = x.getSnapshotBeforeUpdate(b.elementType === b.type ? t : Ci(b.type, t), J);
                  x.__reactInternalSnapshotBeforeUpdate = w;
                }
                break;
              case 3:
                var u = b.stateNode.containerInfo;
                1 === u.nodeType ? u.textContent = "" : 9 === u.nodeType && u.documentElement && u.removeChild(u.documentElement);
                break;
              case 5:
              case 6:
              case 4:
              case 17:
                break;
              default:
                throw Error(p(163));
            }
          } catch (F) {
            W(b, b.return, F);
          }
          a = b.sibling;
          if (null !== a) {
            a.return = b.return;
            V = a;
            break;
          }
          V = b.return;
        }
        n = Nj;
        Nj = false;
        return n;
      }
      __name(Oj, "Oj");
      function Pj(a, b, c) {
        var d = b.updateQueue;
        d = null !== d ? d.lastEffect : null;
        if (null !== d) {
          var e = d = d.next;
          do {
            if ((e.tag & a) === a) {
              var f = e.destroy;
              e.destroy = void 0;
              void 0 !== f && Mj(b, c, f);
            }
            e = e.next;
          } while (e !== d);
        }
      }
      __name(Pj, "Pj");
      function Qj(a, b) {
        b = b.updateQueue;
        b = null !== b ? b.lastEffect : null;
        if (null !== b) {
          var c = b = b.next;
          do {
            if ((c.tag & a) === a) {
              var d = c.create;
              c.destroy = d();
            }
            c = c.next;
          } while (c !== b);
        }
      }
      __name(Qj, "Qj");
      function Rj(a) {
        var b = a.ref;
        if (null !== b) {
          var c = a.stateNode;
          switch (a.tag) {
            case 5:
              a = c;
              break;
            default:
              a = c;
          }
          "function" === typeof b ? b(a) : b.current = a;
        }
      }
      __name(Rj, "Rj");
      function Sj(a) {
        var b = a.alternate;
        null !== b && (a.alternate = null, Sj(b));
        a.child = null;
        a.deletions = null;
        a.sibling = null;
        5 === a.tag && (b = a.stateNode, null !== b && (delete b[Of], delete b[Pf], delete b[of], delete b[Qf], delete b[Rf]));
        a.stateNode = null;
        a.return = null;
        a.dependencies = null;
        a.memoizedProps = null;
        a.memoizedState = null;
        a.pendingProps = null;
        a.stateNode = null;
        a.updateQueue = null;
      }
      __name(Sj, "Sj");
      function Tj(a) {
        return 5 === a.tag || 3 === a.tag || 4 === a.tag;
      }
      __name(Tj, "Tj");
      function Uj(a) {
        a: for (; ; ) {
          for (; null === a.sibling; ) {
            if (null === a.return || Tj(a.return)) return null;
            a = a.return;
          }
          a.sibling.return = a.return;
          for (a = a.sibling; 5 !== a.tag && 6 !== a.tag && 18 !== a.tag; ) {
            if (a.flags & 2) continue a;
            if (null === a.child || 4 === a.tag) continue a;
            else a.child.return = a, a = a.child;
          }
          if (!(a.flags & 2)) return a.stateNode;
        }
      }
      __name(Uj, "Uj");
      function Vj(a, b, c) {
        var d = a.tag;
        if (5 === d || 6 === d) a = a.stateNode, b ? 8 === c.nodeType ? c.parentNode.insertBefore(a, b) : c.insertBefore(a, b) : (8 === c.nodeType ? (b = c.parentNode, b.insertBefore(a, c)) : (b = c, b.appendChild(a)), c = c._reactRootContainer, null !== c && void 0 !== c || null !== b.onclick || (b.onclick = Bf));
        else if (4 !== d && (a = a.child, null !== a)) for (Vj(a, b, c), a = a.sibling; null !== a; ) Vj(a, b, c), a = a.sibling;
      }
      __name(Vj, "Vj");
      function Wj(a, b, c) {
        var d = a.tag;
        if (5 === d || 6 === d) a = a.stateNode, b ? c.insertBefore(a, b) : c.appendChild(a);
        else if (4 !== d && (a = a.child, null !== a)) for (Wj(a, b, c), a = a.sibling; null !== a; ) Wj(a, b, c), a = a.sibling;
      }
      __name(Wj, "Wj");
      var X = null;
      var Xj = false;
      function Yj(a, b, c) {
        for (c = c.child; null !== c; ) Zj(a, b, c), c = c.sibling;
      }
      __name(Yj, "Yj");
      function Zj(a, b, c) {
        if (lc && "function" === typeof lc.onCommitFiberUnmount) try {
          lc.onCommitFiberUnmount(kc, c);
        } catch (h) {
        }
        switch (c.tag) {
          case 5:
            U || Lj(c, b);
          case 6:
            var d = X, e = Xj;
            X = null;
            Yj(a, b, c);
            X = d;
            Xj = e;
            null !== X && (Xj ? (a = X, c = c.stateNode, 8 === a.nodeType ? a.parentNode.removeChild(c) : a.removeChild(c)) : X.removeChild(c.stateNode));
            break;
          case 18:
            null !== X && (Xj ? (a = X, c = c.stateNode, 8 === a.nodeType ? Kf(a.parentNode, c) : 1 === a.nodeType && Kf(a, c), bd(a)) : Kf(X, c.stateNode));
            break;
          case 4:
            d = X;
            e = Xj;
            X = c.stateNode.containerInfo;
            Xj = true;
            Yj(a, b, c);
            X = d;
            Xj = e;
            break;
          case 0:
          case 11:
          case 14:
          case 15:
            if (!U && (d = c.updateQueue, null !== d && (d = d.lastEffect, null !== d))) {
              e = d = d.next;
              do {
                var f = e, g = f.destroy;
                f = f.tag;
                void 0 !== g && (0 !== (f & 2) ? Mj(c, b, g) : 0 !== (f & 4) && Mj(c, b, g));
                e = e.next;
              } while (e !== d);
            }
            Yj(a, b, c);
            break;
          case 1:
            if (!U && (Lj(c, b), d = c.stateNode, "function" === typeof d.componentWillUnmount)) try {
              d.props = c.memoizedProps, d.state = c.memoizedState, d.componentWillUnmount();
            } catch (h) {
              W(c, b, h);
            }
            Yj(a, b, c);
            break;
          case 21:
            Yj(a, b, c);
            break;
          case 22:
            c.mode & 1 ? (U = (d = U) || null !== c.memoizedState, Yj(a, b, c), U = d) : Yj(a, b, c);
            break;
          default:
            Yj(a, b, c);
        }
      }
      __name(Zj, "Zj");
      function ak(a) {
        var b = a.updateQueue;
        if (null !== b) {
          a.updateQueue = null;
          var c = a.stateNode;
          null === c && (c = a.stateNode = new Kj());
          b.forEach(function(b2) {
            var d = bk.bind(null, a, b2);
            c.has(b2) || (c.add(b2), b2.then(d, d));
          });
        }
      }
      __name(ak, "ak");
      function ck(a, b) {
        var c = b.deletions;
        if (null !== c) for (var d = 0; d < c.length; d++) {
          var e = c[d];
          try {
            var f = a, g = b, h = g;
            a: for (; null !== h; ) {
              switch (h.tag) {
                case 5:
                  X = h.stateNode;
                  Xj = false;
                  break a;
                case 3:
                  X = h.stateNode.containerInfo;
                  Xj = true;
                  break a;
                case 4:
                  X = h.stateNode.containerInfo;
                  Xj = true;
                  break a;
              }
              h = h.return;
            }
            if (null === X) throw Error(p(160));
            Zj(f, g, e);
            X = null;
            Xj = false;
            var k = e.alternate;
            null !== k && (k.return = null);
            e.return = null;
          } catch (l) {
            W(e, b, l);
          }
        }
        if (b.subtreeFlags & 12854) for (b = b.child; null !== b; ) dk(b, a), b = b.sibling;
      }
      __name(ck, "ck");
      function dk(a, b) {
        var c = a.alternate, d = a.flags;
        switch (a.tag) {
          case 0:
          case 11:
          case 14:
          case 15:
            ck(b, a);
            ek(a);
            if (d & 4) {
              try {
                Pj(3, a, a.return), Qj(3, a);
              } catch (t) {
                W(a, a.return, t);
              }
              try {
                Pj(5, a, a.return);
              } catch (t) {
                W(a, a.return, t);
              }
            }
            break;
          case 1:
            ck(b, a);
            ek(a);
            d & 512 && null !== c && Lj(c, c.return);
            break;
          case 5:
            ck(b, a);
            ek(a);
            d & 512 && null !== c && Lj(c, c.return);
            if (a.flags & 32) {
              var e = a.stateNode;
              try {
                ob(e, "");
              } catch (t) {
                W(a, a.return, t);
              }
            }
            if (d & 4 && (e = a.stateNode, null != e)) {
              var f = a.memoizedProps, g = null !== c ? c.memoizedProps : f, h = a.type, k = a.updateQueue;
              a.updateQueue = null;
              if (null !== k) try {
                "input" === h && "radio" === f.type && null != f.name && ab(e, f);
                vb(h, g);
                var l = vb(h, f);
                for (g = 0; g < k.length; g += 2) {
                  var m = k[g], q = k[g + 1];
                  "style" === m ? sb(e, q) : "dangerouslySetInnerHTML" === m ? nb(e, q) : "children" === m ? ob(e, q) : ta(e, m, q, l);
                }
                switch (h) {
                  case "input":
                    bb(e, f);
                    break;
                  case "textarea":
                    ib(e, f);
                    break;
                  case "select":
                    var r = e._wrapperState.wasMultiple;
                    e._wrapperState.wasMultiple = !!f.multiple;
                    var y = f.value;
                    null != y ? fb(e, !!f.multiple, y, false) : r !== !!f.multiple && (null != f.defaultValue ? fb(
                      e,
                      !!f.multiple,
                      f.defaultValue,
                      true
                    ) : fb(e, !!f.multiple, f.multiple ? [] : "", false));
                }
                e[Pf] = f;
              } catch (t) {
                W(a, a.return, t);
              }
            }
            break;
          case 6:
            ck(b, a);
            ek(a);
            if (d & 4) {
              if (null === a.stateNode) throw Error(p(162));
              e = a.stateNode;
              f = a.memoizedProps;
              try {
                e.nodeValue = f;
              } catch (t) {
                W(a, a.return, t);
              }
            }
            break;
          case 3:
            ck(b, a);
            ek(a);
            if (d & 4 && null !== c && c.memoizedState.isDehydrated) try {
              bd(b.containerInfo);
            } catch (t) {
              W(a, a.return, t);
            }
            break;
          case 4:
            ck(b, a);
            ek(a);
            break;
          case 13:
            ck(b, a);
            ek(a);
            e = a.child;
            e.flags & 8192 && (f = null !== e.memoizedState, e.stateNode.isHidden = f, !f || null !== e.alternate && null !== e.alternate.memoizedState || (fk = B()));
            d & 4 && ak(a);
            break;
          case 22:
            m = null !== c && null !== c.memoizedState;
            a.mode & 1 ? (U = (l = U) || m, ck(b, a), U = l) : ck(b, a);
            ek(a);
            if (d & 8192) {
              l = null !== a.memoizedState;
              if ((a.stateNode.isHidden = l) && !m && 0 !== (a.mode & 1)) for (V = a, m = a.child; null !== m; ) {
                for (q = V = m; null !== V; ) {
                  r = V;
                  y = r.child;
                  switch (r.tag) {
                    case 0:
                    case 11:
                    case 14:
                    case 15:
                      Pj(4, r, r.return);
                      break;
                    case 1:
                      Lj(r, r.return);
                      var n = r.stateNode;
                      if ("function" === typeof n.componentWillUnmount) {
                        d = r;
                        c = r.return;
                        try {
                          b = d, n.props = b.memoizedProps, n.state = b.memoizedState, n.componentWillUnmount();
                        } catch (t) {
                          W(d, c, t);
                        }
                      }
                      break;
                    case 5:
                      Lj(r, r.return);
                      break;
                    case 22:
                      if (null !== r.memoizedState) {
                        gk(q);
                        continue;
                      }
                  }
                  null !== y ? (y.return = r, V = y) : gk(q);
                }
                m = m.sibling;
              }
              a: for (m = null, q = a; ; ) {
                if (5 === q.tag) {
                  if (null === m) {
                    m = q;
                    try {
                      e = q.stateNode, l ? (f = e.style, "function" === typeof f.setProperty ? f.setProperty("display", "none", "important") : f.display = "none") : (h = q.stateNode, k = q.memoizedProps.style, g = void 0 !== k && null !== k && k.hasOwnProperty("display") ? k.display : null, h.style.display = rb("display", g));
                    } catch (t) {
                      W(a, a.return, t);
                    }
                  }
                } else if (6 === q.tag) {
                  if (null === m) try {
                    q.stateNode.nodeValue = l ? "" : q.memoizedProps;
                  } catch (t) {
                    W(a, a.return, t);
                  }
                } else if ((22 !== q.tag && 23 !== q.tag || null === q.memoizedState || q === a) && null !== q.child) {
                  q.child.return = q;
                  q = q.child;
                  continue;
                }
                if (q === a) break a;
                for (; null === q.sibling; ) {
                  if (null === q.return || q.return === a) break a;
                  m === q && (m = null);
                  q = q.return;
                }
                m === q && (m = null);
                q.sibling.return = q.return;
                q = q.sibling;
              }
            }
            break;
          case 19:
            ck(b, a);
            ek(a);
            d & 4 && ak(a);
            break;
          case 21:
            break;
          default:
            ck(
              b,
              a
            ), ek(a);
        }
      }
      __name(dk, "dk");
      function ek(a) {
        var b = a.flags;
        if (b & 2) {
          try {
            a: {
              for (var c = a.return; null !== c; ) {
                if (Tj(c)) {
                  var d = c;
                  break a;
                }
                c = c.return;
              }
              throw Error(p(160));
            }
            switch (d.tag) {
              case 5:
                var e = d.stateNode;
                d.flags & 32 && (ob(e, ""), d.flags &= -33);
                var f = Uj(a);
                Wj(a, f, e);
                break;
              case 3:
              case 4:
                var g = d.stateNode.containerInfo, h = Uj(a);
                Vj(a, h, g);
                break;
              default:
                throw Error(p(161));
            }
          } catch (k) {
            W(a, a.return, k);
          }
          a.flags &= -3;
        }
        b & 4096 && (a.flags &= -4097);
      }
      __name(ek, "ek");
      function hk(a, b, c) {
        V = a;
        ik(a, b, c);
      }
      __name(hk, "hk");
      function ik(a, b, c) {
        for (var d = 0 !== (a.mode & 1); null !== V; ) {
          var e = V, f = e.child;
          if (22 === e.tag && d) {
            var g = null !== e.memoizedState || Jj;
            if (!g) {
              var h = e.alternate, k = null !== h && null !== h.memoizedState || U;
              h = Jj;
              var l = U;
              Jj = g;
              if ((U = k) && !l) for (V = e; null !== V; ) g = V, k = g.child, 22 === g.tag && null !== g.memoizedState ? jk(e) : null !== k ? (k.return = g, V = k) : jk(e);
              for (; null !== f; ) V = f, ik(f, b, c), f = f.sibling;
              V = e;
              Jj = h;
              U = l;
            }
            kk(a, b, c);
          } else 0 !== (e.subtreeFlags & 8772) && null !== f ? (f.return = e, V = f) : kk(a, b, c);
        }
      }
      __name(ik, "ik");
      function kk(a) {
        for (; null !== V; ) {
          var b = V;
          if (0 !== (b.flags & 8772)) {
            var c = b.alternate;
            try {
              if (0 !== (b.flags & 8772)) switch (b.tag) {
                case 0:
                case 11:
                case 15:
                  U || Qj(5, b);
                  break;
                case 1:
                  var d = b.stateNode;
                  if (b.flags & 4 && !U) if (null === c) d.componentDidMount();
                  else {
                    var e = b.elementType === b.type ? c.memoizedProps : Ci(b.type, c.memoizedProps);
                    d.componentDidUpdate(e, c.memoizedState, d.__reactInternalSnapshotBeforeUpdate);
                  }
                  var f = b.updateQueue;
                  null !== f && sh(b, f, d);
                  break;
                case 3:
                  var g = b.updateQueue;
                  if (null !== g) {
                    c = null;
                    if (null !== b.child) switch (b.child.tag) {
                      case 5:
                        c = b.child.stateNode;
                        break;
                      case 1:
                        c = b.child.stateNode;
                    }
                    sh(b, g, c);
                  }
                  break;
                case 5:
                  var h = b.stateNode;
                  if (null === c && b.flags & 4) {
                    c = h;
                    var k = b.memoizedProps;
                    switch (b.type) {
                      case "button":
                      case "input":
                      case "select":
                      case "textarea":
                        k.autoFocus && c.focus();
                        break;
                      case "img":
                        k.src && (c.src = k.src);
                    }
                  }
                  break;
                case 6:
                  break;
                case 4:
                  break;
                case 12:
                  break;
                case 13:
                  if (null === b.memoizedState) {
                    var l = b.alternate;
                    if (null !== l) {
                      var m = l.memoizedState;
                      if (null !== m) {
                        var q = m.dehydrated;
                        null !== q && bd(q);
                      }
                    }
                  }
                  break;
                case 19:
                case 17:
                case 21:
                case 22:
                case 23:
                case 25:
                  break;
                default:
                  throw Error(p(163));
              }
              U || b.flags & 512 && Rj(b);
            } catch (r) {
              W(b, b.return, r);
            }
          }
          if (b === a) {
            V = null;
            break;
          }
          c = b.sibling;
          if (null !== c) {
            c.return = b.return;
            V = c;
            break;
          }
          V = b.return;
        }
      }
      __name(kk, "kk");
      function gk(a) {
        for (; null !== V; ) {
          var b = V;
          if (b === a) {
            V = null;
            break;
          }
          var c = b.sibling;
          if (null !== c) {
            c.return = b.return;
            V = c;
            break;
          }
          V = b.return;
        }
      }
      __name(gk, "gk");
      function jk(a) {
        for (; null !== V; ) {
          var b = V;
          try {
            switch (b.tag) {
              case 0:
              case 11:
              case 15:
                var c = b.return;
                try {
                  Qj(4, b);
                } catch (k) {
                  W(b, c, k);
                }
                break;
              case 1:
                var d = b.stateNode;
                if ("function" === typeof d.componentDidMount) {
                  var e = b.return;
                  try {
                    d.componentDidMount();
                  } catch (k) {
                    W(b, e, k);
                  }
                }
                var f = b.return;
                try {
                  Rj(b);
                } catch (k) {
                  W(b, f, k);
                }
                break;
              case 5:
                var g = b.return;
                try {
                  Rj(b);
                } catch (k) {
                  W(b, g, k);
                }
            }
          } catch (k) {
            W(b, b.return, k);
          }
          if (b === a) {
            V = null;
            break;
          }
          var h = b.sibling;
          if (null !== h) {
            h.return = b.return;
            V = h;
            break;
          }
          V = b.return;
        }
      }
      __name(jk, "jk");
      var lk = Math.ceil;
      var mk = ua.ReactCurrentDispatcher;
      var nk = ua.ReactCurrentOwner;
      var ok = ua.ReactCurrentBatchConfig;
      var K = 0;
      var Q = null;
      var Y = null;
      var Z = 0;
      var fj = 0;
      var ej = Uf(0);
      var T = 0;
      var pk = null;
      var rh = 0;
      var qk = 0;
      var rk = 0;
      var sk = null;
      var tk = null;
      var fk = 0;
      var Gj = Infinity;
      var uk = null;
      var Oi = false;
      var Pi = null;
      var Ri = null;
      var vk = false;
      var wk = null;
      var xk = 0;
      var yk = 0;
      var zk = null;
      var Ak = -1;
      var Bk = 0;
      function R() {
        return 0 !== (K & 6) ? B() : -1 !== Ak ? Ak : Ak = B();
      }
      __name(R, "R");
      function yi(a) {
        if (0 === (a.mode & 1)) return 1;
        if (0 !== (K & 2) && 0 !== Z) return Z & -Z;
        if (null !== Kg.transition) return 0 === Bk && (Bk = yc()), Bk;
        a = C;
        if (0 !== a) return a;
        a = window.event;
        a = void 0 === a ? 16 : jd(a.type);
        return a;
      }
      __name(yi, "yi");
      function gi(a, b, c, d) {
        if (50 < yk) throw yk = 0, zk = null, Error(p(185));
        Ac(a, c, d);
        if (0 === (K & 2) || a !== Q) a === Q && (0 === (K & 2) && (qk |= c), 4 === T && Ck(a, Z)), Dk(a, d), 1 === c && 0 === K && 0 === (b.mode & 1) && (Gj = B() + 500, fg && jg());
      }
      __name(gi, "gi");
      function Dk(a, b) {
        var c = a.callbackNode;
        wc(a, b);
        var d = uc(a, a === Q ? Z : 0);
        if (0 === d) null !== c && bc(c), a.callbackNode = null, a.callbackPriority = 0;
        else if (b = d & -d, a.callbackPriority !== b) {
          null != c && bc(c);
          if (1 === b) 0 === a.tag ? ig(Ek.bind(null, a)) : hg(Ek.bind(null, a)), Jf(function() {
            0 === (K & 6) && jg();
          }), c = null;
          else {
            switch (Dc(d)) {
              case 1:
                c = fc;
                break;
              case 4:
                c = gc;
                break;
              case 16:
                c = hc;
                break;
              case 536870912:
                c = jc;
                break;
              default:
                c = hc;
            }
            c = Fk(c, Gk.bind(null, a));
          }
          a.callbackPriority = b;
          a.callbackNode = c;
        }
      }
      __name(Dk, "Dk");
      function Gk(a, b) {
        Ak = -1;
        Bk = 0;
        if (0 !== (K & 6)) throw Error(p(327));
        var c = a.callbackNode;
        if (Hk() && a.callbackNode !== c) return null;
        var d = uc(a, a === Q ? Z : 0);
        if (0 === d) return null;
        if (0 !== (d & 30) || 0 !== (d & a.expiredLanes) || b) b = Ik(a, d);
        else {
          b = d;
          var e = K;
          K |= 2;
          var f = Jk();
          if (Q !== a || Z !== b) uk = null, Gj = B() + 500, Kk(a, b);
          do
            try {
              Lk();
              break;
            } catch (h) {
              Mk(a, h);
            }
          while (1);
          $g();
          mk.current = f;
          K = e;
          null !== Y ? b = 0 : (Q = null, Z = 0, b = T);
        }
        if (0 !== b) {
          2 === b && (e = xc(a), 0 !== e && (d = e, b = Nk(a, e)));
          if (1 === b) throw c = pk, Kk(a, 0), Ck(a, d), Dk(a, B()), c;
          if (6 === b) Ck(a, d);
          else {
            e = a.current.alternate;
            if (0 === (d & 30) && !Ok(e) && (b = Ik(a, d), 2 === b && (f = xc(a), 0 !== f && (d = f, b = Nk(a, f))), 1 === b)) throw c = pk, Kk(a, 0), Ck(a, d), Dk(a, B()), c;
            a.finishedWork = e;
            a.finishedLanes = d;
            switch (b) {
              case 0:
              case 1:
                throw Error(p(345));
              case 2:
                Pk(a, tk, uk);
                break;
              case 3:
                Ck(a, d);
                if ((d & 130023424) === d && (b = fk + 500 - B(), 10 < b)) {
                  if (0 !== uc(a, 0)) break;
                  e = a.suspendedLanes;
                  if ((e & d) !== d) {
                    R();
                    a.pingedLanes |= a.suspendedLanes & e;
                    break;
                  }
                  a.timeoutHandle = Ff(Pk.bind(null, a, tk, uk), b);
                  break;
                }
                Pk(a, tk, uk);
                break;
              case 4:
                Ck(a, d);
                if ((d & 4194240) === d) break;
                b = a.eventTimes;
                for (e = -1; 0 < d; ) {
                  var g = 31 - oc(d);
                  f = 1 << g;
                  g = b[g];
                  g > e && (e = g);
                  d &= ~f;
                }
                d = e;
                d = B() - d;
                d = (120 > d ? 120 : 480 > d ? 480 : 1080 > d ? 1080 : 1920 > d ? 1920 : 3e3 > d ? 3e3 : 4320 > d ? 4320 : 1960 * lk(d / 1960)) - d;
                if (10 < d) {
                  a.timeoutHandle = Ff(Pk.bind(null, a, tk, uk), d);
                  break;
                }
                Pk(a, tk, uk);
                break;
              case 5:
                Pk(a, tk, uk);
                break;
              default:
                throw Error(p(329));
            }
          }
        }
        Dk(a, B());
        return a.callbackNode === c ? Gk.bind(null, a) : null;
      }
      __name(Gk, "Gk");
      function Nk(a, b) {
        var c = sk;
        a.current.memoizedState.isDehydrated && (Kk(a, b).flags |= 256);
        a = Ik(a, b);
        2 !== a && (b = tk, tk = c, null !== b && Fj(b));
        return a;
      }
      __name(Nk, "Nk");
      function Fj(a) {
        null === tk ? tk = a : tk.push.apply(tk, a);
      }
      __name(Fj, "Fj");
      function Ok(a) {
        for (var b = a; ; ) {
          if (b.flags & 16384) {
            var c = b.updateQueue;
            if (null !== c && (c = c.stores, null !== c)) for (var d = 0; d < c.length; d++) {
              var e = c[d], f = e.getSnapshot;
              e = e.value;
              try {
                if (!He(f(), e)) return false;
              } catch (g) {
                return false;
              }
            }
          }
          c = b.child;
          if (b.subtreeFlags & 16384 && null !== c) c.return = b, b = c;
          else {
            if (b === a) break;
            for (; null === b.sibling; ) {
              if (null === b.return || b.return === a) return true;
              b = b.return;
            }
            b.sibling.return = b.return;
            b = b.sibling;
          }
        }
        return true;
      }
      __name(Ok, "Ok");
      function Ck(a, b) {
        b &= ~rk;
        b &= ~qk;
        a.suspendedLanes |= b;
        a.pingedLanes &= ~b;
        for (a = a.expirationTimes; 0 < b; ) {
          var c = 31 - oc(b), d = 1 << c;
          a[c] = -1;
          b &= ~d;
        }
      }
      __name(Ck, "Ck");
      function Ek(a) {
        if (0 !== (K & 6)) throw Error(p(327));
        Hk();
        var b = uc(a, 0);
        if (0 === (b & 1)) return Dk(a, B()), null;
        var c = Ik(a, b);
        if (0 !== a.tag && 2 === c) {
          var d = xc(a);
          0 !== d && (b = d, c = Nk(a, d));
        }
        if (1 === c) throw c = pk, Kk(a, 0), Ck(a, b), Dk(a, B()), c;
        if (6 === c) throw Error(p(345));
        a.finishedWork = a.current.alternate;
        a.finishedLanes = b;
        Pk(a, tk, uk);
        Dk(a, B());
        return null;
      }
      __name(Ek, "Ek");
      function Qk(a, b) {
        var c = K;
        K |= 1;
        try {
          return a(b);
        } finally {
          K = c, 0 === K && (Gj = B() + 500, fg && jg());
        }
      }
      __name(Qk, "Qk");
      function Rk(a) {
        null !== wk && 0 === wk.tag && 0 === (K & 6) && Hk();
        var b = K;
        K |= 1;
        var c = ok.transition, d = C;
        try {
          if (ok.transition = null, C = 1, a) return a();
        } finally {
          C = d, ok.transition = c, K = b, 0 === (K & 6) && jg();
        }
      }
      __name(Rk, "Rk");
      function Hj() {
        fj = ej.current;
        E(ej);
      }
      __name(Hj, "Hj");
      function Kk(a, b) {
        a.finishedWork = null;
        a.finishedLanes = 0;
        var c = a.timeoutHandle;
        -1 !== c && (a.timeoutHandle = -1, Gf(c));
        if (null !== Y) for (c = Y.return; null !== c; ) {
          var d = c;
          wg(d);
          switch (d.tag) {
            case 1:
              d = d.type.childContextTypes;
              null !== d && void 0 !== d && $f();
              break;
            case 3:
              zh();
              E(Wf);
              E(H);
              Eh();
              break;
            case 5:
              Bh(d);
              break;
            case 4:
              zh();
              break;
            case 13:
              E(L);
              break;
            case 19:
              E(L);
              break;
            case 10:
              ah(d.type._context);
              break;
            case 22:
            case 23:
              Hj();
          }
          c = c.return;
        }
        Q = a;
        Y = a = Pg(a.current, null);
        Z = fj = b;
        T = 0;
        pk = null;
        rk = qk = rh = 0;
        tk = sk = null;
        if (null !== fh) {
          for (b = 0; b < fh.length; b++) if (c = fh[b], d = c.interleaved, null !== d) {
            c.interleaved = null;
            var e = d.next, f = c.pending;
            if (null !== f) {
              var g = f.next;
              f.next = e;
              d.next = g;
            }
            c.pending = d;
          }
          fh = null;
        }
        return a;
      }
      __name(Kk, "Kk");
      function Mk(a, b) {
        do {
          var c = Y;
          try {
            $g();
            Fh.current = Rh;
            if (Ih) {
              for (var d = M.memoizedState; null !== d; ) {
                var e = d.queue;
                null !== e && (e.pending = null);
                d = d.next;
              }
              Ih = false;
            }
            Hh = 0;
            O = N = M = null;
            Jh = false;
            Kh = 0;
            nk.current = null;
            if (null === c || null === c.return) {
              T = 1;
              pk = b;
              Y = null;
              break;
            }
            a: {
              var f = a, g = c.return, h = c, k = b;
              b = Z;
              h.flags |= 32768;
              if (null !== k && "object" === typeof k && "function" === typeof k.then) {
                var l = k, m = h, q = m.tag;
                if (0 === (m.mode & 1) && (0 === q || 11 === q || 15 === q)) {
                  var r = m.alternate;
                  r ? (m.updateQueue = r.updateQueue, m.memoizedState = r.memoizedState, m.lanes = r.lanes) : (m.updateQueue = null, m.memoizedState = null);
                }
                var y = Ui(g);
                if (null !== y) {
                  y.flags &= -257;
                  Vi(y, g, h, f, b);
                  y.mode & 1 && Si(f, l, b);
                  b = y;
                  k = l;
                  var n = b.updateQueue;
                  if (null === n) {
                    var t = /* @__PURE__ */ new Set();
                    t.add(k);
                    b.updateQueue = t;
                  } else n.add(k);
                  break a;
                } else {
                  if (0 === (b & 1)) {
                    Si(f, l, b);
                    tj();
                    break a;
                  }
                  k = Error(p(426));
                }
              } else if (I && h.mode & 1) {
                var J = Ui(g);
                if (null !== J) {
                  0 === (J.flags & 65536) && (J.flags |= 256);
                  Vi(J, g, h, f, b);
                  Jg(Ji(k, h));
                  break a;
                }
              }
              f = k = Ji(k, h);
              4 !== T && (T = 2);
              null === sk ? sk = [f] : sk.push(f);
              f = g;
              do {
                switch (f.tag) {
                  case 3:
                    f.flags |= 65536;
                    b &= -b;
                    f.lanes |= b;
                    var x = Ni(f, k, b);
                    ph(f, x);
                    break a;
                  case 1:
                    h = k;
                    var w = f.type, u = f.stateNode;
                    if (0 === (f.flags & 128) && ("function" === typeof w.getDerivedStateFromError || null !== u && "function" === typeof u.componentDidCatch && (null === Ri || !Ri.has(u)))) {
                      f.flags |= 65536;
                      b &= -b;
                      f.lanes |= b;
                      var F = Qi(f, h, b);
                      ph(f, F);
                      break a;
                    }
                }
                f = f.return;
              } while (null !== f);
            }
            Sk(c);
          } catch (na) {
            b = na;
            Y === c && null !== c && (Y = c = c.return);
            continue;
          }
          break;
        } while (1);
      }
      __name(Mk, "Mk");
      function Jk() {
        var a = mk.current;
        mk.current = Rh;
        return null === a ? Rh : a;
      }
      __name(Jk, "Jk");
      function tj() {
        if (0 === T || 3 === T || 2 === T) T = 4;
        null === Q || 0 === (rh & 268435455) && 0 === (qk & 268435455) || Ck(Q, Z);
      }
      __name(tj, "tj");
      function Ik(a, b) {
        var c = K;
        K |= 2;
        var d = Jk();
        if (Q !== a || Z !== b) uk = null, Kk(a, b);
        do
          try {
            Tk();
            break;
          } catch (e) {
            Mk(a, e);
          }
        while (1);
        $g();
        K = c;
        mk.current = d;
        if (null !== Y) throw Error(p(261));
        Q = null;
        Z = 0;
        return T;
      }
      __name(Ik, "Ik");
      function Tk() {
        for (; null !== Y; ) Uk(Y);
      }
      __name(Tk, "Tk");
      function Lk() {
        for (; null !== Y && !cc(); ) Uk(Y);
      }
      __name(Lk, "Lk");
      function Uk(a) {
        var b = Vk(a.alternate, a, fj);
        a.memoizedProps = a.pendingProps;
        null === b ? Sk(a) : Y = b;
        nk.current = null;
      }
      __name(Uk, "Uk");
      function Sk(a) {
        var b = a;
        do {
          var c = b.alternate;
          a = b.return;
          if (0 === (b.flags & 32768)) {
            if (c = Ej(c, b, fj), null !== c) {
              Y = c;
              return;
            }
          } else {
            c = Ij(c, b);
            if (null !== c) {
              c.flags &= 32767;
              Y = c;
              return;
            }
            if (null !== a) a.flags |= 32768, a.subtreeFlags = 0, a.deletions = null;
            else {
              T = 6;
              Y = null;
              return;
            }
          }
          b = b.sibling;
          if (null !== b) {
            Y = b;
            return;
          }
          Y = b = a;
        } while (null !== b);
        0 === T && (T = 5);
      }
      __name(Sk, "Sk");
      function Pk(a, b, c) {
        var d = C, e = ok.transition;
        try {
          ok.transition = null, C = 1, Wk(a, b, c, d);
        } finally {
          ok.transition = e, C = d;
        }
        return null;
      }
      __name(Pk, "Pk");
      function Wk(a, b, c, d) {
        do
          Hk();
        while (null !== wk);
        if (0 !== (K & 6)) throw Error(p(327));
        c = a.finishedWork;
        var e = a.finishedLanes;
        if (null === c) return null;
        a.finishedWork = null;
        a.finishedLanes = 0;
        if (c === a.current) throw Error(p(177));
        a.callbackNode = null;
        a.callbackPriority = 0;
        var f = c.lanes | c.childLanes;
        Bc(a, f);
        a === Q && (Y = Q = null, Z = 0);
        0 === (c.subtreeFlags & 2064) && 0 === (c.flags & 2064) || vk || (vk = true, Fk(hc, function() {
          Hk();
          return null;
        }));
        f = 0 !== (c.flags & 15990);
        if (0 !== (c.subtreeFlags & 15990) || f) {
          f = ok.transition;
          ok.transition = null;
          var g = C;
          C = 1;
          var h = K;
          K |= 4;
          nk.current = null;
          Oj(a, c);
          dk(c, a);
          Oe(Df);
          dd = !!Cf;
          Df = Cf = null;
          a.current = c;
          hk(c, a, e);
          dc();
          K = h;
          C = g;
          ok.transition = f;
        } else a.current = c;
        vk && (vk = false, wk = a, xk = e);
        f = a.pendingLanes;
        0 === f && (Ri = null);
        mc(c.stateNode, d);
        Dk(a, B());
        if (null !== b) for (d = a.onRecoverableError, c = 0; c < b.length; c++) e = b[c], d(e.value, { componentStack: e.stack, digest: e.digest });
        if (Oi) throw Oi = false, a = Pi, Pi = null, a;
        0 !== (xk & 1) && 0 !== a.tag && Hk();
        f = a.pendingLanes;
        0 !== (f & 1) ? a === zk ? yk++ : (yk = 0, zk = a) : yk = 0;
        jg();
        return null;
      }
      __name(Wk, "Wk");
      function Hk() {
        if (null !== wk) {
          var a = Dc(xk), b = ok.transition, c = C;
          try {
            ok.transition = null;
            C = 16 > a ? 16 : a;
            if (null === wk) var d = false;
            else {
              a = wk;
              wk = null;
              xk = 0;
              if (0 !== (K & 6)) throw Error(p(331));
              var e = K;
              K |= 4;
              for (V = a.current; null !== V; ) {
                var f = V, g = f.child;
                if (0 !== (V.flags & 16)) {
                  var h = f.deletions;
                  if (null !== h) {
                    for (var k = 0; k < h.length; k++) {
                      var l = h[k];
                      for (V = l; null !== V; ) {
                        var m = V;
                        switch (m.tag) {
                          case 0:
                          case 11:
                          case 15:
                            Pj(8, m, f);
                        }
                        var q = m.child;
                        if (null !== q) q.return = m, V = q;
                        else for (; null !== V; ) {
                          m = V;
                          var r = m.sibling, y = m.return;
                          Sj(m);
                          if (m === l) {
                            V = null;
                            break;
                          }
                          if (null !== r) {
                            r.return = y;
                            V = r;
                            break;
                          }
                          V = y;
                        }
                      }
                    }
                    var n = f.alternate;
                    if (null !== n) {
                      var t = n.child;
                      if (null !== t) {
                        n.child = null;
                        do {
                          var J = t.sibling;
                          t.sibling = null;
                          t = J;
                        } while (null !== t);
                      }
                    }
                    V = f;
                  }
                }
                if (0 !== (f.subtreeFlags & 2064) && null !== g) g.return = f, V = g;
                else b: for (; null !== V; ) {
                  f = V;
                  if (0 !== (f.flags & 2048)) switch (f.tag) {
                    case 0:
                    case 11:
                    case 15:
                      Pj(9, f, f.return);
                  }
                  var x = f.sibling;
                  if (null !== x) {
                    x.return = f.return;
                    V = x;
                    break b;
                  }
                  V = f.return;
                }
              }
              var w = a.current;
              for (V = w; null !== V; ) {
                g = V;
                var u = g.child;
                if (0 !== (g.subtreeFlags & 2064) && null !== u) u.return = g, V = u;
                else b: for (g = w; null !== V; ) {
                  h = V;
                  if (0 !== (h.flags & 2048)) try {
                    switch (h.tag) {
                      case 0:
                      case 11:
                      case 15:
                        Qj(9, h);
                    }
                  } catch (na) {
                    W(h, h.return, na);
                  }
                  if (h === g) {
                    V = null;
                    break b;
                  }
                  var F = h.sibling;
                  if (null !== F) {
                    F.return = h.return;
                    V = F;
                    break b;
                  }
                  V = h.return;
                }
              }
              K = e;
              jg();
              if (lc && "function" === typeof lc.onPostCommitFiberRoot) try {
                lc.onPostCommitFiberRoot(kc, a);
              } catch (na) {
              }
              d = true;
            }
            return d;
          } finally {
            C = c, ok.transition = b;
          }
        }
        return false;
      }
      __name(Hk, "Hk");
      function Xk(a, b, c) {
        b = Ji(c, b);
        b = Ni(a, b, 1);
        a = nh(a, b, 1);
        b = R();
        null !== a && (Ac(a, 1, b), Dk(a, b));
      }
      __name(Xk, "Xk");
      function W(a, b, c) {
        if (3 === a.tag) Xk(a, a, c);
        else for (; null !== b; ) {
          if (3 === b.tag) {
            Xk(b, a, c);
            break;
          } else if (1 === b.tag) {
            var d = b.stateNode;
            if ("function" === typeof b.type.getDerivedStateFromError || "function" === typeof d.componentDidCatch && (null === Ri || !Ri.has(d))) {
              a = Ji(c, a);
              a = Qi(b, a, 1);
              b = nh(b, a, 1);
              a = R();
              null !== b && (Ac(b, 1, a), Dk(b, a));
              break;
            }
          }
          b = b.return;
        }
      }
      __name(W, "W");
      function Ti(a, b, c) {
        var d = a.pingCache;
        null !== d && d.delete(b);
        b = R();
        a.pingedLanes |= a.suspendedLanes & c;
        Q === a && (Z & c) === c && (4 === T || 3 === T && (Z & 130023424) === Z && 500 > B() - fk ? Kk(a, 0) : rk |= c);
        Dk(a, b);
      }
      __name(Ti, "Ti");
      function Yk(a, b) {
        0 === b && (0 === (a.mode & 1) ? b = 1 : (b = sc, sc <<= 1, 0 === (sc & 130023424) && (sc = 4194304)));
        var c = R();
        a = ih(a, b);
        null !== a && (Ac(a, b, c), Dk(a, c));
      }
      __name(Yk, "Yk");
      function uj(a) {
        var b = a.memoizedState, c = 0;
        null !== b && (c = b.retryLane);
        Yk(a, c);
      }
      __name(uj, "uj");
      function bk(a, b) {
        var c = 0;
        switch (a.tag) {
          case 13:
            var d = a.stateNode;
            var e = a.memoizedState;
            null !== e && (c = e.retryLane);
            break;
          case 19:
            d = a.stateNode;
            break;
          default:
            throw Error(p(314));
        }
        null !== d && d.delete(b);
        Yk(a, c);
      }
      __name(bk, "bk");
      var Vk;
      Vk = /* @__PURE__ */ __name(function(a, b, c) {
        if (null !== a) if (a.memoizedProps !== b.pendingProps || Wf.current) dh = true;
        else {
          if (0 === (a.lanes & c) && 0 === (b.flags & 128)) return dh = false, yj(a, b, c);
          dh = 0 !== (a.flags & 131072) ? true : false;
        }
        else dh = false, I && 0 !== (b.flags & 1048576) && ug(b, ng, b.index);
        b.lanes = 0;
        switch (b.tag) {
          case 2:
            var d = b.type;
            ij(a, b);
            a = b.pendingProps;
            var e = Yf(b, H.current);
            ch(b, c);
            e = Nh(null, b, d, a, e, c);
            var f = Sh();
            b.flags |= 1;
            "object" === typeof e && null !== e && "function" === typeof e.render && void 0 === e.$$typeof ? (b.tag = 1, b.memoizedState = null, b.updateQueue = null, Zf(d) ? (f = true, cg(b)) : f = false, b.memoizedState = null !== e.state && void 0 !== e.state ? e.state : null, kh(b), e.updater = Ei, b.stateNode = e, e._reactInternals = b, Ii(b, d, a, c), b = jj(null, b, d, true, f, c)) : (b.tag = 0, I && f && vg(b), Xi(null, b, e, c), b = b.child);
            return b;
          case 16:
            d = b.elementType;
            a: {
              ij(a, b);
              a = b.pendingProps;
              e = d._init;
              d = e(d._payload);
              b.type = d;
              e = b.tag = Zk(d);
              a = Ci(d, a);
              switch (e) {
                case 0:
                  b = cj(null, b, d, a, c);
                  break a;
                case 1:
                  b = hj(null, b, d, a, c);
                  break a;
                case 11:
                  b = Yi(null, b, d, a, c);
                  break a;
                case 14:
                  b = $i(null, b, d, Ci(d.type, a), c);
                  break a;
              }
              throw Error(p(
                306,
                d,
                ""
              ));
            }
            return b;
          case 0:
            return d = b.type, e = b.pendingProps, e = b.elementType === d ? e : Ci(d, e), cj(a, b, d, e, c);
          case 1:
            return d = b.type, e = b.pendingProps, e = b.elementType === d ? e : Ci(d, e), hj(a, b, d, e, c);
          case 3:
            a: {
              kj(b);
              if (null === a) throw Error(p(387));
              d = b.pendingProps;
              f = b.memoizedState;
              e = f.element;
              lh(a, b);
              qh(b, d, null, c);
              var g = b.memoizedState;
              d = g.element;
              if (f.isDehydrated) if (f = { element: d, isDehydrated: false, cache: g.cache, pendingSuspenseBoundaries: g.pendingSuspenseBoundaries, transitions: g.transitions }, b.updateQueue.baseState = f, b.memoizedState = f, b.flags & 256) {
                e = Ji(Error(p(423)), b);
                b = lj(a, b, d, c, e);
                break a;
              } else if (d !== e) {
                e = Ji(Error(p(424)), b);
                b = lj(a, b, d, c, e);
                break a;
              } else for (yg = Lf(b.stateNode.containerInfo.firstChild), xg = b, I = true, zg = null, c = Vg(b, null, d, c), b.child = c; c; ) c.flags = c.flags & -3 | 4096, c = c.sibling;
              else {
                Ig();
                if (d === e) {
                  b = Zi(a, b, c);
                  break a;
                }
                Xi(a, b, d, c);
              }
              b = b.child;
            }
            return b;
          case 5:
            return Ah(b), null === a && Eg(b), d = b.type, e = b.pendingProps, f = null !== a ? a.memoizedProps : null, g = e.children, Ef(d, e) ? g = null : null !== f && Ef(d, f) && (b.flags |= 32), gj(a, b), Xi(a, b, g, c), b.child;
          case 6:
            return null === a && Eg(b), null;
          case 13:
            return oj(a, b, c);
          case 4:
            return yh(b, b.stateNode.containerInfo), d = b.pendingProps, null === a ? b.child = Ug(b, null, d, c) : Xi(a, b, d, c), b.child;
          case 11:
            return d = b.type, e = b.pendingProps, e = b.elementType === d ? e : Ci(d, e), Yi(a, b, d, e, c);
          case 7:
            return Xi(a, b, b.pendingProps, c), b.child;
          case 8:
            return Xi(a, b, b.pendingProps.children, c), b.child;
          case 12:
            return Xi(a, b, b.pendingProps.children, c), b.child;
          case 10:
            a: {
              d = b.type._context;
              e = b.pendingProps;
              f = b.memoizedProps;
              g = e.value;
              G(Wg, d._currentValue);
              d._currentValue = g;
              if (null !== f) if (He(f.value, g)) {
                if (f.children === e.children && !Wf.current) {
                  b = Zi(a, b, c);
                  break a;
                }
              } else for (f = b.child, null !== f && (f.return = b); null !== f; ) {
                var h = f.dependencies;
                if (null !== h) {
                  g = f.child;
                  for (var k = h.firstContext; null !== k; ) {
                    if (k.context === d) {
                      if (1 === f.tag) {
                        k = mh(-1, c & -c);
                        k.tag = 2;
                        var l = f.updateQueue;
                        if (null !== l) {
                          l = l.shared;
                          var m = l.pending;
                          null === m ? k.next = k : (k.next = m.next, m.next = k);
                          l.pending = k;
                        }
                      }
                      f.lanes |= c;
                      k = f.alternate;
                      null !== k && (k.lanes |= c);
                      bh(
                        f.return,
                        c,
                        b
                      );
                      h.lanes |= c;
                      break;
                    }
                    k = k.next;
                  }
                } else if (10 === f.tag) g = f.type === b.type ? null : f.child;
                else if (18 === f.tag) {
                  g = f.return;
                  if (null === g) throw Error(p(341));
                  g.lanes |= c;
                  h = g.alternate;
                  null !== h && (h.lanes |= c);
                  bh(g, c, b);
                  g = f.sibling;
                } else g = f.child;
                if (null !== g) g.return = f;
                else for (g = f; null !== g; ) {
                  if (g === b) {
                    g = null;
                    break;
                  }
                  f = g.sibling;
                  if (null !== f) {
                    f.return = g.return;
                    g = f;
                    break;
                  }
                  g = g.return;
                }
                f = g;
              }
              Xi(a, b, e.children, c);
              b = b.child;
            }
            return b;
          case 9:
            return e = b.type, d = b.pendingProps.children, ch(b, c), e = eh(e), d = d(e), b.flags |= 1, Xi(a, b, d, c), b.child;
          case 14:
            return d = b.type, e = Ci(d, b.pendingProps), e = Ci(d.type, e), $i(a, b, d, e, c);
          case 15:
            return bj(a, b, b.type, b.pendingProps, c);
          case 17:
            return d = b.type, e = b.pendingProps, e = b.elementType === d ? e : Ci(d, e), ij(a, b), b.tag = 1, Zf(d) ? (a = true, cg(b)) : a = false, ch(b, c), Gi(b, d, e), Ii(b, d, e, c), jj(null, b, d, true, a, c);
          case 19:
            return xj(a, b, c);
          case 22:
            return dj(a, b, c);
        }
        throw Error(p(156, b.tag));
      }, "Vk");
      function Fk(a, b) {
        return ac(a, b);
      }
      __name(Fk, "Fk");
      function $k(a, b, c, d) {
        this.tag = a;
        this.key = c;
        this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null;
        this.index = 0;
        this.ref = null;
        this.pendingProps = b;
        this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null;
        this.mode = d;
        this.subtreeFlags = this.flags = 0;
        this.deletions = null;
        this.childLanes = this.lanes = 0;
        this.alternate = null;
      }
      __name($k, "$k");
      function Bg(a, b, c, d) {
        return new $k(a, b, c, d);
      }
      __name(Bg, "Bg");
      function aj(a) {
        a = a.prototype;
        return !(!a || !a.isReactComponent);
      }
      __name(aj, "aj");
      function Zk(a) {
        if ("function" === typeof a) return aj(a) ? 1 : 0;
        if (void 0 !== a && null !== a) {
          a = a.$$typeof;
          if (a === Da) return 11;
          if (a === Ga) return 14;
        }
        return 2;
      }
      __name(Zk, "Zk");
      function Pg(a, b) {
        var c = a.alternate;
        null === c ? (c = Bg(a.tag, b, a.key, a.mode), c.elementType = a.elementType, c.type = a.type, c.stateNode = a.stateNode, c.alternate = a, a.alternate = c) : (c.pendingProps = b, c.type = a.type, c.flags = 0, c.subtreeFlags = 0, c.deletions = null);
        c.flags = a.flags & 14680064;
        c.childLanes = a.childLanes;
        c.lanes = a.lanes;
        c.child = a.child;
        c.memoizedProps = a.memoizedProps;
        c.memoizedState = a.memoizedState;
        c.updateQueue = a.updateQueue;
        b = a.dependencies;
        c.dependencies = null === b ? null : { lanes: b.lanes, firstContext: b.firstContext };
        c.sibling = a.sibling;
        c.index = a.index;
        c.ref = a.ref;
        return c;
      }
      __name(Pg, "Pg");
      function Rg(a, b, c, d, e, f) {
        var g = 2;
        d = a;
        if ("function" === typeof a) aj(a) && (g = 1);
        else if ("string" === typeof a) g = 5;
        else a: switch (a) {
          case ya:
            return Tg(c.children, e, f, b);
          case za:
            g = 8;
            e |= 8;
            break;
          case Aa:
            return a = Bg(12, c, b, e | 2), a.elementType = Aa, a.lanes = f, a;
          case Ea:
            return a = Bg(13, c, b, e), a.elementType = Ea, a.lanes = f, a;
          case Fa:
            return a = Bg(19, c, b, e), a.elementType = Fa, a.lanes = f, a;
          case Ia:
            return pj(c, e, f, b);
          default:
            if ("object" === typeof a && null !== a) switch (a.$$typeof) {
              case Ba:
                g = 10;
                break a;
              case Ca:
                g = 9;
                break a;
              case Da:
                g = 11;
                break a;
              case Ga:
                g = 14;
                break a;
              case Ha:
                g = 16;
                d = null;
                break a;
            }
            throw Error(p(130, null == a ? a : typeof a, ""));
        }
        b = Bg(g, c, b, e);
        b.elementType = a;
        b.type = d;
        b.lanes = f;
        return b;
      }
      __name(Rg, "Rg");
      function Tg(a, b, c, d) {
        a = Bg(7, a, d, b);
        a.lanes = c;
        return a;
      }
      __name(Tg, "Tg");
      function pj(a, b, c, d) {
        a = Bg(22, a, d, b);
        a.elementType = Ia;
        a.lanes = c;
        a.stateNode = { isHidden: false };
        return a;
      }
      __name(pj, "pj");
      function Qg(a, b, c) {
        a = Bg(6, a, null, b);
        a.lanes = c;
        return a;
      }
      __name(Qg, "Qg");
      function Sg(a, b, c) {
        b = Bg(4, null !== a.children ? a.children : [], a.key, b);
        b.lanes = c;
        b.stateNode = { containerInfo: a.containerInfo, pendingChildren: null, implementation: a.implementation };
        return b;
      }
      __name(Sg, "Sg");
      function al(a, b, c, d, e) {
        this.tag = b;
        this.containerInfo = a;
        this.finishedWork = this.pingCache = this.current = this.pendingChildren = null;
        this.timeoutHandle = -1;
        this.callbackNode = this.pendingContext = this.context = null;
        this.callbackPriority = 0;
        this.eventTimes = zc(0);
        this.expirationTimes = zc(-1);
        this.entangledLanes = this.finishedLanes = this.mutableReadLanes = this.expiredLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0;
        this.entanglements = zc(0);
        this.identifierPrefix = d;
        this.onRecoverableError = e;
        this.mutableSourceEagerHydrationData = null;
      }
      __name(al, "al");
      function bl(a, b, c, d, e, f, g, h, k) {
        a = new al(a, b, c, h, k);
        1 === b ? (b = 1, true === f && (b |= 8)) : b = 0;
        f = Bg(3, null, null, b);
        a.current = f;
        f.stateNode = a;
        f.memoizedState = { element: d, isDehydrated: c, cache: null, transitions: null, pendingSuspenseBoundaries: null };
        kh(f);
        return a;
      }
      __name(bl, "bl");
      function cl(a, b, c) {
        var d = 3 < arguments.length && void 0 !== arguments[3] ? arguments[3] : null;
        return { $$typeof: wa, key: null == d ? null : "" + d, children: a, containerInfo: b, implementation: c };
      }
      __name(cl, "cl");
      function dl(a) {
        if (!a) return Vf;
        a = a._reactInternals;
        a: {
          if (Vb(a) !== a || 1 !== a.tag) throw Error(p(170));
          var b = a;
          do {
            switch (b.tag) {
              case 3:
                b = b.stateNode.context;
                break a;
              case 1:
                if (Zf(b.type)) {
                  b = b.stateNode.__reactInternalMemoizedMergedChildContext;
                  break a;
                }
            }
            b = b.return;
          } while (null !== b);
          throw Error(p(171));
        }
        if (1 === a.tag) {
          var c = a.type;
          if (Zf(c)) return bg(a, c, b);
        }
        return b;
      }
      __name(dl, "dl");
      function el(a, b, c, d, e, f, g, h, k) {
        a = bl(c, d, true, a, e, f, g, h, k);
        a.context = dl(null);
        c = a.current;
        d = R();
        e = yi(c);
        f = mh(d, e);
        f.callback = void 0 !== b && null !== b ? b : null;
        nh(c, f, e);
        a.current.lanes = e;
        Ac(a, e, d);
        Dk(a, d);
        return a;
      }
      __name(el, "el");
      function fl(a, b, c, d) {
        var e = b.current, f = R(), g = yi(e);
        c = dl(c);
        null === b.context ? b.context = c : b.pendingContext = c;
        b = mh(f, g);
        b.payload = { element: a };
        d = void 0 === d ? null : d;
        null !== d && (b.callback = d);
        a = nh(e, b, g);
        null !== a && (gi(a, e, g, f), oh(a, e, g));
        return g;
      }
      __name(fl, "fl");
      function gl(a) {
        a = a.current;
        if (!a.child) return null;
        switch (a.child.tag) {
          case 5:
            return a.child.stateNode;
          default:
            return a.child.stateNode;
        }
      }
      __name(gl, "gl");
      function hl(a, b) {
        a = a.memoizedState;
        if (null !== a && null !== a.dehydrated) {
          var c = a.retryLane;
          a.retryLane = 0 !== c && c < b ? c : b;
        }
      }
      __name(hl, "hl");
      function il(a, b) {
        hl(a, b);
        (a = a.alternate) && hl(a, b);
      }
      __name(il, "il");
      function jl() {
        return null;
      }
      __name(jl, "jl");
      var kl = "function" === typeof reportError ? reportError : function(a) {
        console.error(a);
      };
      function ll(a) {
        this._internalRoot = a;
      }
      __name(ll, "ll");
      ml.prototype.render = ll.prototype.render = function(a) {
        var b = this._internalRoot;
        if (null === b) throw Error(p(409));
        fl(a, b, null, null);
      };
      ml.prototype.unmount = ll.prototype.unmount = function() {
        var a = this._internalRoot;
        if (null !== a) {
          this._internalRoot = null;
          var b = a.containerInfo;
          Rk(function() {
            fl(null, a, null, null);
          });
          b[uf] = null;
        }
      };
      function ml(a) {
        this._internalRoot = a;
      }
      __name(ml, "ml");
      ml.prototype.unstable_scheduleHydration = function(a) {
        if (a) {
          var b = Hc();
          a = { blockedOn: null, target: a, priority: b };
          for (var c = 0; c < Qc.length && 0 !== b && b < Qc[c].priority; c++) ;
          Qc.splice(c, 0, a);
          0 === c && Vc(a);
        }
      };
      function nl(a) {
        return !(!a || 1 !== a.nodeType && 9 !== a.nodeType && 11 !== a.nodeType);
      }
      __name(nl, "nl");
      function ol(a) {
        return !(!a || 1 !== a.nodeType && 9 !== a.nodeType && 11 !== a.nodeType && (8 !== a.nodeType || " react-mount-point-unstable " !== a.nodeValue));
      }
      __name(ol, "ol");
      function pl() {
      }
      __name(pl, "pl");
      function ql(a, b, c, d, e) {
        if (e) {
          if ("function" === typeof d) {
            var f = d;
            d = /* @__PURE__ */ __name(function() {
              var a2 = gl(g);
              f.call(a2);
            }, "d");
          }
          var g = el(b, d, a, 0, null, false, false, "", pl);
          a._reactRootContainer = g;
          a[uf] = g.current;
          sf(8 === a.nodeType ? a.parentNode : a);
          Rk();
          return g;
        }
        for (; e = a.lastChild; ) a.removeChild(e);
        if ("function" === typeof d) {
          var h = d;
          d = /* @__PURE__ */ __name(function() {
            var a2 = gl(k);
            h.call(a2);
          }, "d");
        }
        var k = bl(a, 0, false, null, null, false, false, "", pl);
        a._reactRootContainer = k;
        a[uf] = k.current;
        sf(8 === a.nodeType ? a.parentNode : a);
        Rk(function() {
          fl(b, k, c, d);
        });
        return k;
      }
      __name(ql, "ql");
      function rl(a, b, c, d, e) {
        var f = c._reactRootContainer;
        if (f) {
          var g = f;
          if ("function" === typeof e) {
            var h = e;
            e = /* @__PURE__ */ __name(function() {
              var a2 = gl(g);
              h.call(a2);
            }, "e");
          }
          fl(b, g, a, e);
        } else g = ql(c, b, a, e, d);
        return gl(g);
      }
      __name(rl, "rl");
      Ec = /* @__PURE__ */ __name(function(a) {
        switch (a.tag) {
          case 3:
            var b = a.stateNode;
            if (b.current.memoizedState.isDehydrated) {
              var c = tc(b.pendingLanes);
              0 !== c && (Cc(b, c | 1), Dk(b, B()), 0 === (K & 6) && (Gj = B() + 500, jg()));
            }
            break;
          case 13:
            Rk(function() {
              var b2 = ih(a, 1);
              if (null !== b2) {
                var c2 = R();
                gi(b2, a, 1, c2);
              }
            }), il(a, 1);
        }
      }, "Ec");
      Fc = /* @__PURE__ */ __name(function(a) {
        if (13 === a.tag) {
          var b = ih(a, 134217728);
          if (null !== b) {
            var c = R();
            gi(b, a, 134217728, c);
          }
          il(a, 134217728);
        }
      }, "Fc");
      Gc = /* @__PURE__ */ __name(function(a) {
        if (13 === a.tag) {
          var b = yi(a), c = ih(a, b);
          if (null !== c) {
            var d = R();
            gi(c, a, b, d);
          }
          il(a, b);
        }
      }, "Gc");
      Hc = /* @__PURE__ */ __name(function() {
        return C;
      }, "Hc");
      Ic = /* @__PURE__ */ __name(function(a, b) {
        var c = C;
        try {
          return C = a, b();
        } finally {
          C = c;
        }
      }, "Ic");
      yb = /* @__PURE__ */ __name(function(a, b, c) {
        switch (b) {
          case "input":
            bb(a, c);
            b = c.name;
            if ("radio" === c.type && null != b) {
              for (c = a; c.parentNode; ) c = c.parentNode;
              c = c.querySelectorAll("input[name=" + JSON.stringify("" + b) + '][type="radio"]');
              for (b = 0; b < c.length; b++) {
                var d = c[b];
                if (d !== a && d.form === a.form) {
                  var e = Db(d);
                  if (!e) throw Error(p(90));
                  Wa(d);
                  bb(d, e);
                }
              }
            }
            break;
          case "textarea":
            ib(a, c);
            break;
          case "select":
            b = c.value, null != b && fb(a, !!c.multiple, b, false);
        }
      }, "yb");
      Gb = Qk;
      Hb = Rk;
      var sl = { usingClientEntryPoint: false, Events: [Cb, ue, Db, Eb, Fb, Qk] };
      var tl = { findFiberByHostInstance: Wc, bundleType: 0, version: "18.3.1", rendererPackageName: "react-dom" };
      var ul = { bundleType: tl.bundleType, version: tl.version, rendererPackageName: tl.rendererPackageName, rendererConfig: tl.rendererConfig, overrideHookState: null, overrideHookStateDeletePath: null, overrideHookStateRenamePath: null, overrideProps: null, overridePropsDeletePath: null, overridePropsRenamePath: null, setErrorHandler: null, setSuspenseHandler: null, scheduleUpdate: null, currentDispatcherRef: ua.ReactCurrentDispatcher, findHostInstanceByFiber: /* @__PURE__ */ __name(function(a) {
        a = Zb(a);
        return null === a ? null : a.stateNode;
      }, "findHostInstanceByFiber"), findFiberByHostInstance: tl.findFiberByHostInstance || jl, findHostInstancesForRefresh: null, scheduleRefresh: null, scheduleRoot: null, setRefreshHandler: null, getCurrentFiber: null, reconcilerVersion: "18.3.1-next-f1338f8080-20240426" };
      if ("undefined" !== typeof __REACT_DEVTOOLS_GLOBAL_HOOK__) {
        vl = __REACT_DEVTOOLS_GLOBAL_HOOK__;
        if (!vl.isDisabled && vl.supportsFiber) try {
          kc = vl.inject(ul), lc = vl;
        } catch (a) {
        }
      }
      var vl;
      exports.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED = sl;
      exports.createPortal = function(a, b) {
        var c = 2 < arguments.length && void 0 !== arguments[2] ? arguments[2] : null;
        if (!nl(b)) throw Error(p(200));
        return cl(a, b, null, c);
      };
      exports.createRoot = function(a, b) {
        if (!nl(a)) throw Error(p(299));
        var c = false, d = "", e = kl;
        null !== b && void 0 !== b && (true === b.unstable_strictMode && (c = true), void 0 !== b.identifierPrefix && (d = b.identifierPrefix), void 0 !== b.onRecoverableError && (e = b.onRecoverableError));
        b = bl(a, 1, false, null, null, c, false, d, e);
        a[uf] = b.current;
        sf(8 === a.nodeType ? a.parentNode : a);
        return new ll(b);
      };
      exports.findDOMNode = function(a) {
        if (null == a) return null;
        if (1 === a.nodeType) return a;
        var b = a._reactInternals;
        if (void 0 === b) {
          if ("function" === typeof a.render) throw Error(p(188));
          a = Object.keys(a).join(",");
          throw Error(p(268, a));
        }
        a = Zb(b);
        a = null === a ? null : a.stateNode;
        return a;
      };
      exports.flushSync = function(a) {
        return Rk(a);
      };
      exports.hydrate = function(a, b, c) {
        if (!ol(b)) throw Error(p(200));
        return rl(null, a, b, true, c);
      };
      exports.hydrateRoot = function(a, b, c) {
        if (!nl(a)) throw Error(p(405));
        var d = null != c && c.hydratedSources || null, e = false, f = "", g = kl;
        null !== c && void 0 !== c && (true === c.unstable_strictMode && (e = true), void 0 !== c.identifierPrefix && (f = c.identifierPrefix), void 0 !== c.onRecoverableError && (g = c.onRecoverableError));
        b = el(b, null, a, 1, null != c ? c : null, e, false, f, g);
        a[uf] = b.current;
        sf(a);
        if (d) for (a = 0; a < d.length; a++) c = d[a], e = c._getVersion, e = e(c._source), null == b.mutableSourceEagerHydrationData ? b.mutableSourceEagerHydrationData = [c, e] : b.mutableSourceEagerHydrationData.push(
          c,
          e
        );
        return new ml(b);
      };
      exports.render = function(a, b, c) {
        if (!ol(b)) throw Error(p(200));
        return rl(null, a, b, false, c);
      };
      exports.unmountComponentAtNode = function(a) {
        if (!ol(a)) throw Error(p(40));
        return a._reactRootContainer ? (Rk(function() {
          rl(null, null, a, false, function() {
            a._reactRootContainer = null;
            a[uf] = null;
          });
        }), true) : false;
      };
      exports.unstable_batchedUpdates = Qk;
      exports.unstable_renderSubtreeIntoContainer = function(a, b, c, d) {
        if (!ol(c)) throw Error(p(200));
        if (null == a || void 0 === a._reactInternals) throw Error(p(38));
        return rl(a, b, c, false, d);
      };
      exports.version = "18.3.1-next-f1338f8080-20240426";
    }
  });

  // node_modules/.pnpm/react-dom@18.3.1_react@18.3.1/node_modules/react-dom/index.js
  var require_react_dom = __commonJS({
    "node_modules/.pnpm/react-dom@18.3.1_react@18.3.1/node_modules/react-dom/index.js"(exports, module) {
      "use strict";
      function checkDCE() {
        if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ === "undefined" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE !== "function") {
          return;
        }
        if (false) {
          throw new Error("^_^");
        }
        try {
          __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(checkDCE);
        } catch (err) {
          console.error(err);
        }
      }
      __name(checkDCE, "checkDCE");
      if (true) {
        checkDCE();
        module.exports = require_react_dom_production_min();
      } else {
        module.exports = null;
      }
    }
  });

  // node_modules/.pnpm/react-dom@18.3.1_react@18.3.1/node_modules/react-dom/client.js
  var require_client = __commonJS({
    "node_modules/.pnpm/react-dom@18.3.1_react@18.3.1/node_modules/react-dom/client.js"(exports) {
      "use strict";
      var m = require_react_dom();
      if (true) {
        exports.createRoot = m.createRoot;
        exports.hydrateRoot = m.hydrateRoot;
      } else {
        i = m.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED;
        exports.createRoot = function(c, o) {
          i.usingClientEntryPoint = true;
          try {
            return m.createRoot(c, o);
          } finally {
            i.usingClientEntryPoint = false;
          }
        };
        exports.hydrateRoot = function(c, h, o) {
          i.usingClientEntryPoint = true;
          try {
            return m.hydrateRoot(c, h, o);
          } finally {
            i.usingClientEntryPoint = false;
          }
        };
      }
      var i;
    }
  });

  // node_modules/.pnpm/react@18.3.1/node_modules/react/cjs/react-jsx-runtime.production.min.js
  var require_react_jsx_runtime_production_min = __commonJS({
    "node_modules/.pnpm/react@18.3.1/node_modules/react/cjs/react-jsx-runtime.production.min.js"(exports) {
      "use strict";
      var f = require_react();
      var k = Symbol.for("react.element");
      var l = Symbol.for("react.fragment");
      var m = Object.prototype.hasOwnProperty;
      var n = f.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner;
      var p = { key: true, ref: true, __self: true, __source: true };
      function q(c, a, g) {
        var b, d = {}, e = null, h = null;
        void 0 !== g && (e = "" + g);
        void 0 !== a.key && (e = "" + a.key);
        void 0 !== a.ref && (h = a.ref);
        for (b in a) m.call(a, b) && !p.hasOwnProperty(b) && (d[b] = a[b]);
        if (c && c.defaultProps) for (b in a = c.defaultProps, a) void 0 === d[b] && (d[b] = a[b]);
        return { $$typeof: k, type: c, key: e, ref: h, props: d, _owner: n.current };
      }
      __name(q, "q");
      exports.Fragment = l;
      exports.jsx = q;
      exports.jsxs = q;
    }
  });

  // node_modules/.pnpm/react@18.3.1/node_modules/react/jsx-runtime.js
  var require_jsx_runtime = __commonJS({
    "node_modules/.pnpm/react@18.3.1/node_modules/react/jsx-runtime.js"(exports, module) {
      "use strict";
      if (true) {
        module.exports = require_react_jsx_runtime_production_min();
      } else {
        module.exports = null;
      }
    }
  });

  // src/agy/client.tsx
  var import_client = __toESM(require_client(), 1);

  // src/types.ts
  var TaskError = class extends Error {
    constructor(code, message, details) {
      super(message);
      this.code = code;
      this.details = details;
      this.name = "TaskError";
    }
    static {
      __name(this, "TaskError");
    }
  };

  // src/agy/adapter.ts
  function getWindowSidecar() {
    return globalThis.window?.sidecar;
  }
  __name(getWindowSidecar, "getWindowSidecar");
  function uriToWorkspacePath(uri) {
    if (!uri.startsWith("file://")) return uri;
    try {
      return decodeURIComponent(new URL(uri).pathname);
    } catch {
      return uri.replace(/^file:\/\//, "");
    }
  }
  __name(uriToWorkspacePath, "uriToWorkspacePath");
  function workspaceTitleFromPath(path) {
    const parts = path.replace(/\/+$/, "").split("/").filter(Boolean);
    return parts.at(-1) || path;
  }
  __name(workspaceTitleFromPath, "workspaceTitleFromPath");
  async function requestJson(fetcher, url, options) {
    const response = await fetcher(url, {
      method: options?.method ?? "POST",
      ...options?.signal ? { signal: options.signal } : {},
      ...options?.body !== void 0 ? { body: JSON.stringify(options.body) } : {}
    });
    const text = await response.text();
    let parsed = {};
    if (text) {
      try {
        parsed = JSON.parse(text);
      } catch {
        if (!response.ok) throw new Error(text);
        throw new Error(`Invalid JSON response from ${url}`);
      }
    }
    if (!response.ok) {
      const err = parsed;
      if (err.code) {
        throw new TaskError(err.code, err.error || response.statusText, err.details);
      }
      throw new Error(err.error || response.statusText || `HTTP ${response.status}`);
    }
    return parsed;
  }
  __name(requestJson, "requestJson");
  function createAgyAdapters(sidecar = getWindowSidecar()) {
    const fetcher = sidecar?.fetch ? sidecar.fetch.bind(sidecar) : fetch.bind(globalThis);
    const taskListeners = /* @__PURE__ */ new Set();
    const statusListeners = /* @__PURE__ */ new Set();
    let statusMap = /* @__PURE__ */ new Map();
    let lastRevision = "";
    const notifyTasks = /* @__PURE__ */ __name(() => {
      for (const listener of taskListeners) listener();
    }, "notifyTasks");
    const notifyStatuses = /* @__PURE__ */ __name(() => {
      for (const listener of statusListeners) listener();
    }, "notifyStatuses");
    const pollRevision = /* @__PURE__ */ __name(async () => {
      if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
      try {
        const { revision } = await requestJson(fetcher, "/api/revision", { method: "GET" });
        if (lastRevision && revision !== lastRevision) {
          notifyTasks();
        }
        lastRevision = revision;
      } catch {
      }
    }, "pollRevision");
    const refreshStatuses = /* @__PURE__ */ __name(async () => {
      if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
      try {
        const { statuses } = await requestJson(fetcher, "/api/sessions/statuses", { method: "GET" });
        const next = /* @__PURE__ */ new Map();
        for (const item of statuses) next.set(item.sessionId, item);
        statusMap = next;
        notifyStatuses();
      } catch {
      }
    }, "refreshStatuses");
    let revisionTimer;
    let statusTimer;
    const onVisibilityChange = /* @__PURE__ */ __name(() => {
      if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
      if (taskListeners.size > 0) void pollRevision();
      if (statusListeners.size > 0) void refreshStatuses();
    }, "onVisibilityChange");
    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", onVisibilityChange);
    }
    const ensureRevisionTimer = /* @__PURE__ */ __name(() => {
      if (revisionTimer || taskListeners.size === 0) return;
      void pollRevision();
      revisionTimer = setInterval(() => {
        void pollRevision();
      }, 1e4);
    }, "ensureRevisionTimer");
    const maybeStopRevisionTimer = /* @__PURE__ */ __name(() => {
      if (taskListeners.size === 0 && revisionTimer) {
        clearInterval(revisionTimer);
        revisionTimer = void 0;
      }
    }, "maybeStopRevisionTimer");
    const ensureStatusTimer = /* @__PURE__ */ __name(() => {
      if (statusTimer || statusListeners.size === 0) return;
      void refreshStatuses();
      statusTimer = setInterval(() => {
        void refreshStatuses();
      }, 15e3);
    }, "ensureStatusTimer");
    const maybeStopStatusTimer = /* @__PURE__ */ __name(() => {
      if (statusListeners.size === 0 && statusTimer) {
        clearInterval(statusTimer);
        statusTimer = void 0;
      }
    }, "maybeStopStatusTimer");
    const port = {
      getState: /* @__PURE__ */ __name((signal) => requestJson(fetcher, "/api/state", { method: "GET", signal }), "getState"),
      configure: /* @__PURE__ */ __name(async (settings) => {
        const state = await requestJson(fetcher, "/api/configure", { body: settings });
        notifyTasks();
        return state;
      }, "configure"),
      readTask: /* @__PURE__ */ __name((id, signal) => requestJson(fetcher, "/api/tasks/read", { body: { id }, signal }), "readTask"),
      createTask: /* @__PURE__ */ __name(async (input) => {
        const record = await requestJson(fetcher, "/api/tasks/create", { body: input });
        notifyTasks();
        return record;
      }, "createTask"),
      updateTask: /* @__PURE__ */ __name(async (id, changes, expectedVersion) => {
        const record = await requestJson(fetcher, "/api/tasks/update", { body: { id, changes, expectedVersion } });
        notifyTasks();
        return record;
      }, "updateTask"),
      deleteTask: /* @__PURE__ */ __name(async (id, expectedVersion) => {
        const { deleted } = await requestJson(fetcher, "/api/tasks/delete", { body: { id, expectedVersion } });
        notifyTasks();
        return deleted;
      }, "deleteTask"),
      readAttachment: /* @__PURE__ */ __name((id, href) => requestJson(fetcher, "/api/tasks/attachment", { body: { id, href } }), "readAttachment"),
      subscribe: /* @__PURE__ */ __name((listener) => {
        taskListeners.add(listener);
        ensureRevisionTimer();
        return () => {
          taskListeners.delete(listener);
          maybeStopRevisionTimer();
        };
      }, "subscribe")
    };
    const statusSource = {
      get: /* @__PURE__ */ __name(() => statusMap, "get"),
      subscribe: /* @__PURE__ */ __name((listener) => {
        statusListeners.add(listener);
        ensureStatusTimer();
        return () => {
          statusListeners.delete(listener);
          maybeStopStatusTimer();
        };
      }, "subscribe")
    };
    const sessions = {
      list: /* @__PURE__ */ __name(async (taskId, signal) => {
        const { bindings } = await requestJson(fetcher, "/api/bindings", {
          body: taskId ? { taskId } : {},
          signal
        });
        return bindings;
      }, "list"),
      statuses: /* @__PURE__ */ __name(() => statusSource, "statuses"),
      title: /* @__PURE__ */ __name((sessionId) => statusMap.get(sessionId)?.title, "title"),
      open: /* @__PURE__ */ __name(async (sessionId) => {
        if (statusMap.get(sessionId)?.archived) {
          throw new Error("\u8BE5 Session \u5DF2\u5F52\u6863\uFF0C\u8BF7\u5148\u5728\u4F1A\u8BDD\u5217\u8868\u4E2D\u6062\u590D\u3002");
        }
        if (!sidecar?.ui?.toggleConversation) {
          throw new Error("\u5F53\u524D\u73AF\u5883\u4E0D\u652F\u6301\u8DF3\u8F6C\u5230\u4F1A\u8BDD\uFF08\u7F3A\u5C11 window.sidecar.ui.toggleConversation\uFF09\u3002");
        }
        sidecar.ui.toggleConversation(sessionId);
        void requestJson(fetcher, "/api/touch", { body: { sessionId } }).then(() => notifyTasks()).catch(() => {
        });
      }, "open"),
      bind: /* @__PURE__ */ __name(async (taskId, sessionId) => {
        await requestJson(fetcher, "/api/bind", { body: { taskId, sessionId } });
        notifyTasks();
      }, "bind"),
      unbind: /* @__PURE__ */ __name(async (taskId, sessionId) => {
        await requestJson(fetcher, "/api/unbind", { body: { taskId, sessionId } });
        notifyTasks();
      }, "unbind"),
      subscribeTargets: /* @__PURE__ */ __name((listener) => sidecar?.onWorkspaceChange ? sidecar.onWorkspaceChange(() => listener()) : () => {
      }, "subscribeTargets"),
      workspaces: /* @__PURE__ */ __name(async () => {
        const uris = await sidecar?.getWorkspaceUris?.().catch(() => []) ?? [];
        const seen = /* @__PURE__ */ new Set();
        const items = [];
        for (const uri of uris) {
          const path = uriToWorkspacePath(uri);
          if (!path || seen.has(path)) continue;
          seen.add(path);
          items.push({ workspaceId: path, path, title: workspaceTitleFromPath(path) });
        }
        return items;
      }, "workspaces")
    };
    return {
      port,
      sessions,
      sessionId: sidecar?.conversationId?.trim() || void 0,
      getPrefs: /* @__PURE__ */ __name(() => requestJson(fetcher, "/api/agy/prefs", { method: "GET" }), "getPrefs"),
      updatePrefs: /* @__PURE__ */ __name((patch) => requestJson(fetcher, "/api/agy/prefs", { body: patch }), "updatePrefs"),
      dispose() {
        if (revisionTimer) clearInterval(revisionTimer);
        if (statusTimer) clearInterval(statusTimer);
        if (typeof document !== "undefined") {
          document.removeEventListener("visibilitychange", onVisibilityChange);
        }
        taskListeners.clear();
        statusListeners.clear();
      }
    };
  }
  __name(createAgyAdapters, "createAgyAdapters");

  // src/agy/outline-pane.tsx
  var import_react9 = __toESM(require_react(), 1);

  // src/ui/task-outline.tsx
  var import_react3 = __toESM(require_react(), 1);
  var import_react_dom = __toESM(require_react_dom(), 1);

  // src/ui/agent-status.ts
  var levelRank = {
    attention: 0,
    running: 1,
    fresh: 2,
    idle: 3,
    blank: 4,
    archived: 5,
    missing: 6
  };
  var levelLabels = {
    attention: "\u7B49\u4F60\u5904\u7406",
    running: "\u8FD0\u884C\u4E2D",
    fresh: "\u6709\u65B0\u7ED3\u679C",
    idle: "\u7A7A\u95F2",
    blank: "\u672A\u5F00\u59CB\u5BF9\u8BDD",
    archived: "\u5DF2\u5F52\u6863",
    missing: "\u4E0D\u5B58\u5728"
  };
  function levelOf(status) {
    if (status.pending) return "attention";
    if (status.running) return "running";
    if (status.fresh) return "fresh";
    if (status.archived) return "archived";
    if (status.missing) return "missing";
    if (status.blank) return "blank";
    return "idle";
  }
  __name(levelOf, "levelOf");
  function agentView(statuses) {
    const sorted = [...statuses].sort((a, b) => {
      const rank = levelRank[levelOf(a)] - levelRank[levelOf(b)];
      return rank !== 0 ? rank : (b.updatedAt ?? 0) - (a.updatedAt ?? 0);
    });
    const levels = sorted.map(levelOf);
    const count = /* @__PURE__ */ __name((level) => levels.filter((item) => item === level).length, "count");
    return {
      level: sorted.length ? levels[0] : "idle",
      statuses: sorted,
      attention: count("attention"),
      running: count("running"),
      fresh: count("fresh"),
      active: count("attention") + count("running") + count("fresh")
    };
  }
  __name(agentView, "agentView");
  function chipLabel(view, sessionCount) {
    if (view.attention > 0) return view.attention > 1 ? `\u26A0 ${view.attention} \u7B49\u5904\u7406` : "\u26A0 \u7B49\u4F60\u5904\u7406";
    if (view.running > 0) return view.running > 1 ? `\u25CF ${view.running} \u8FD0\u884C` : "\u25CF \u8FD0\u884C\u4E2D";
    if (view.fresh > 0) return view.fresh > 1 ? `\u2713 ${view.fresh} \u65B0\u7ED3\u679C` : "\u2713 \u65B0\u7ED3\u679C";
    if (sessionCount > 1) return `${sessionCount} \u4F1A\u8BDD`;
    return void 0;
  }
  __name(chipLabel, "chipLabel");

  // src/core/codes.ts
  var TASK_CODE_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]{0,23}$/;
  function normalizeTaskCode(value) {
    return value.trim();
  }
  __name(normalizeTaskCode, "normalizeTaskCode");
  function taskCodeKey(code) {
    return code.trim().toUpperCase();
  }
  __name(taskCodeKey, "taskCodeKey");
  function isValidTaskCode(code) {
    return TASK_CODE_PATTERN.test(code.trim());
  }
  __name(isValidTaskCode, "isValidTaskCode");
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

  // src/ui/shared.ts
  var import_react = __toESM(require_react(), 1);
  var compareTasks = /* @__PURE__ */ __name((a, b) => a.order - b.order || a.id.localeCompare(b.id), "compareTasks");
  var failure = /* @__PURE__ */ __name((cause) => cause instanceof Error ? cause.message : String(cause), "failure");
  var isTransientTransportError = /* @__PURE__ */ __name((message) => /transport failure/i.test(message) || /taskmd\/state failed/i.test(message) || /HTTP 404/i.test(message), "isTransientTransportError");
  function descendants(tasks, id) {
    const result = /* @__PURE__ */ new Set([id]);
    for (let changed = true; changed; ) {
      changed = false;
      for (const task of tasks) if (task.parent && result.has(task.parent) && !result.has(task.id)) {
        result.add(task.id);
        changed = true;
      }
    }
    return result;
  }
  __name(descendants, "descendants");
  function useTasks(port) {
    const [state, setState] = (0, import_react.useState)();
    const [error, setError] = (0, import_react.useState)("");
    const request = (0, import_react.useRef)();
    const refresh = (0, import_react.useCallback)(async () => {
      request.current?.abort();
      const controller = new AbortController();
      request.current = controller;
      try {
        const next = await port.getState(controller.signal);
        if (!controller.signal.aborted) {
          setState(next);
          setError("");
        }
      } catch (cause) {
        if (!controller.signal.aborted) {
          const message = failure(cause);
          if (!isTransientTransportError(message)) setError(message);
        }
      }
    }, [port]);
    (0, import_react.useEffect)(() => {
      setState(void 0);
      void refresh();
      const stop = port.subscribe(() => {
        void refresh();
      });
      const focus = /* @__PURE__ */ __name(() => {
        void refresh();
      }, "focus");
      if (typeof window !== "undefined") window.addEventListener("focus", focus);
      return () => {
        stop();
        request.current?.abort();
        if (typeof window !== "undefined") window.removeEventListener("focus", focus);
      };
    }, [port, refresh]);
    return { state, error, refresh };
  }
  __name(useTasks, "useTasks");
  function useSessions(sessions, port) {
    const [bindings, setBindings] = (0, import_react.useState)([]);
    const [statuses, setStatuses] = (0, import_react.useState)(/* @__PURE__ */ new Map());
    const [error, setError] = (0, import_react.useState)("");
    const [tick, setTick] = (0, import_react.useState)(0);
    const refresh = (0, import_react.useCallback)(() => setTick((value) => value + 1), []);
    (0, import_react.useEffect)(() => port.subscribe(refresh), [port, refresh]);
    (0, import_react.useEffect)(() => {
      const source = sessions?.statuses?.();
      if (!source) {
        setStatuses(/* @__PURE__ */ new Map());
        return;
      }
      const update = /* @__PURE__ */ __name(() => setStatuses(new Map(source.get())), "update");
      update();
      return source.subscribe(update);
    }, [sessions]);
    (0, import_react.useEffect)(() => {
      const controller = new AbortController();
      if (!sessions) {
        setBindings([]);
        return;
      }
      void sessions.list(void 0, controller.signal).then((value) => {
        if (!controller.signal.aborted) {
          setBindings(value);
          setError("");
        }
      }, (cause) => {
        if (!controller.signal.aborted) setError(failure(cause));
      });
      return () => controller.abort();
    }, [sessions, tick]);
    const visible = (0, import_react.useMemo)(
      () => bindings.filter((binding) => {
        const status = statuses.get(binding.sessionId);
        if (!sessions?.statuses) return !status?.archived;
        return status !== void 0 && !status.archived;
      }),
      [bindings, statuses, sessions]
    );
    return { bindings: visible, statuses, error, refresh };
  }
  __name(useSessions, "useSessions");
  function useWorkspaces(sessions) {
    const [items, setItems] = (0, import_react.useState)([]);
    const [error, setError] = (0, import_react.useState)("");
    const [tick, setTick] = (0, import_react.useState)(0);
    const refresh = (0, import_react.useCallback)(() => setTick((value) => value + 1), []);
    (0, import_react.useEffect)(() => sessions?.subscribeTargets?.(refresh), [sessions, refresh]);
    (0, import_react.useEffect)(() => {
      const controller = new AbortController();
      if (!sessions) return;
      void sessions.workspaces(controller.signal).then((value) => {
        if (!controller.signal.aborted) {
          setItems(value);
          setError("");
        }
      }, (cause) => {
        if (!controller.signal.aborted) setError(failure(cause));
      });
      return () => controller.abort();
    }, [sessions, tick]);
    return { items, error, refresh };
  }
  __name(useWorkspaces, "useWorkspaces");
  function sessionLabel(sessions, id, status) {
    return sessions.title?.(id) || status?.title || id;
  }
  __name(sessionLabel, "sessionLabel");
  function agentLabel(status) {
    return status?.missing ? "\u4F1A\u8BDD\u4E0D\u5B58\u5728" : status?.pending ? "\u7B49\u5F85\u56DE\u5E94" : status?.running ? "\u8FD0\u884C\u4E2D" : status?.fresh ? "\u6709\u65B0\u6D88\u606F" : "\u7A7A\u95F2";
  }
  __name(agentLabel, "agentLabel");
  function compareBindings(a, b) {
    const at = a.lastOpenedAt ?? a.createdAt, bt = b.lastOpenedAt ?? b.createdAt;
    return at !== bt ? at < bt ? 1 : -1 : a.sessionId.localeCompare(b.sessionId);
  }
  __name(compareBindings, "compareBindings");
  function useAgentView(sessions, port) {
    const { bindings, statuses, error } = useSessions(sessions, port);
    const bindingsByTask = (0, import_react.useMemo)(() => {
      const map = /* @__PURE__ */ new Map();
      for (const binding of bindings) {
        const list = map.get(binding.taskId) ?? [];
        list.push(binding);
        map.set(binding.taskId, list);
      }
      for (const list of map.values()) list.sort(compareBindings);
      return map;
    }, [bindings]);
    const views = (0, import_react.useMemo)(() => {
      const map = /* @__PURE__ */ new Map();
      for (const [taskId, list] of bindingsByTask) {
        const statusesForTask = list.map((binding) => statuses.get(binding.sessionId)).filter((status) => !!status);
        if (statusesForTask.length) map.set(taskId, agentView(statusesForTask));
      }
      return map;
    }, [bindingsByTask, statuses]);
    const totals = (0, import_react.useMemo)(() => {
      let attention = 0, running = 0, fresh = 0;
      for (const view of views.values()) {
        attention += view.attention;
        running += view.running;
        fresh += view.fresh;
      }
      return { attention, running, fresh };
    }, [views]);
    return { bindings, bindingsByTask, statuses, views, totals, error, enabled: !!sessions?.statuses };
  }
  __name(useAgentView, "useAgentView");
  function subtreeViews(tasks, views) {
    const map = /* @__PURE__ */ new Map();
    if (!tasks?.length || views.size === 0) return map;
    for (const task of tasks) {
      const merged = [];
      for (const id of descendants(tasks, task.id)) merged.push(...views.get(id)?.statuses ?? []);
      if (merged.length) map.set(task.id, agentView(merged));
    }
    return map;
  }
  __name(subtreeViews, "subtreeViews");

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
  function movedOrder(tasks, id, direction) {
    const current = tasks.find((task) => task.id === id);
    if (!current) return;
    const siblings = tasks.filter((task) => task.parent === current.parent).sort(compareTasks);
    const index = siblings.findIndex((task) => task.id === id);
    const target = index + direction;
    if (target < 0 || target >= siblings.length) return;
    const adjacent = siblings[target];
    const outer = siblings[target + direction];
    if (!outer) return adjacent.order + direction;
    const value = adjacent.order + (outer.order - adjacent.order) / 2;
    if (value === adjacent.order || value === outer.order) throw new Error("\u76F8\u90BB\u4EFB\u52A1\u6392\u5E8F\u503C\u91CD\u5408\uFF0C\u8BF7\u5728\u4EFB\u52A1\u8BBE\u7F6E\u4E2D\u8C03\u6574\u6392\u5E8F\u503C\u3002");
    return value;
  }
  __name(movedOrder, "movedOrder");

  // src/ui/session-popover.tsx
  var import_react2 = __toESM(require_react(), 1);
  var import_jsx_runtime = __toESM(require_jsx_runtime(), 1);
  function sessionBadge(statuses, count) {
    const levels = statuses.map(levelOf);
    if (levels.includes("attention")) return { text: `\u26A0 ${count}`, level: "attention" };
    if (levels.includes("running")) return { text: `\u25CF ${count}`, level: "running" };
    if (levels.includes("fresh")) return { text: `\u2713 ${count}`, level: "fresh" };
    return { text: String(count), level: "idle" };
  }
  __name(sessionBadge, "sessionBadge");
  function sessionContextMenu(event, id, title, open) {
    if (open?.(id, title, { x: event.clientX, y: event.clientY })) event.preventDefault();
  }
  __name(sessionContextMenu, "sessionContextMenu");
  function sessionContextKey(event, id, title, open) {
    if (event.key !== "ContextMenu" && !(event.shiftKey && event.key === "F10")) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (open?.(id, title, { x: rect.left + 16, y: rect.bottom })) event.preventDefault();
  }
  __name(sessionContextKey, "sessionContextKey");
  function useSessionPicker() {
    const [picker, setPicker] = (0, import_react2.useState)();
    const hoverOpen = (0, import_react2.useRef)();
    const hoverClose = (0, import_react2.useRef)();
    const clearHover = (0, import_react2.useCallback)(() => {
      if (hoverOpen.current !== void 0) {
        window.clearTimeout(hoverOpen.current);
        hoverOpen.current = void 0;
      }
      if (hoverClose.current !== void 0) {
        window.clearTimeout(hoverClose.current);
        hoverClose.current = void 0;
      }
    }, []);
    const closePicker = (0, import_react2.useCallback)((restoreFocus = false) => {
      clearHover();
      setPicker((current) => {
        if (restoreFocus) current?.anchor.focus();
        return void 0;
      });
    }, [clearHover]);
    (0, import_react2.useEffect)(() => clearHover, [clearHover]);
    const scheduleClose = (0, import_react2.useCallback)(() => {
      if (hoverOpen.current !== void 0) {
        window.clearTimeout(hoverOpen.current);
        hoverOpen.current = void 0;
      }
      if (hoverClose.current !== void 0) window.clearTimeout(hoverClose.current);
      hoverClose.current = window.setTimeout(() => {
        setPicker((current) => current && !current.pinned ? void 0 : current);
        hoverClose.current = void 0;
      }, 180);
    }, []);
    const cancelClose = (0, import_react2.useCallback)(() => {
      if (hoverClose.current !== void 0) {
        window.clearTimeout(hoverClose.current);
        hoverClose.current = void 0;
      }
    }, []);
    const openPicker = (0, import_react2.useCallback)((taskId, anchor, pinned) => {
      clearHover();
      setPicker(
        (current) => current?.taskId === taskId && current.pinned === pinned && pinned ? void 0 : { taskId, anchor, pinned }
      );
    }, [clearHover]);
    const hoverPicker = (0, import_react2.useCallback)((taskId, anchor, delay = 300) => {
      cancelClose();
      if (hoverOpen.current !== void 0) window.clearTimeout(hoverOpen.current);
      hoverOpen.current = window.setTimeout(() => {
        setPicker((current) => current?.pinned ? current : { taskId, anchor, pinned: false });
        hoverOpen.current = void 0;
      }, delay);
    }, [cancelClose]);
    return {
      picker,
      setPicker,
      clearHover,
      closePicker,
      scheduleClose,
      cancelClose,
      openPicker,
      hoverPicker
    };
  }
  __name(useSessionPicker, "useSessionPicker");
  function popoverPosition(anchor, placement) {
    const rect = anchor.getBoundingClientRect();
    const maxHeight = Math.min(320, Math.max(120, window.innerHeight - 16));
    if (placement === "below") {
      const width2 = Math.min(300, Math.max(180, window.innerWidth - 16));
      const left2 = Math.max(8, Math.min(rect.left, window.innerWidth - width2 - 8));
      const spaceBelow = window.innerHeight - rect.bottom - 12;
      const spaceAbove = rect.top - 12;
      if (spaceBelow < 160 && spaceAbove > spaceBelow) {
        const clampedHeight = Math.min(maxHeight, spaceAbove);
        return {
          left: left2,
          top: Math.max(8, rect.top - clampedHeight - 4),
          width: width2,
          maxHeight: clampedHeight
        };
      }
      return {
        left: left2,
        top: Math.min(rect.bottom + 4, Math.max(8, window.innerHeight - 128)),
        width: width2,
        maxHeight: Math.min(maxHeight, Math.max(120, spaceBelow))
      };
    }
    const width = 272;
    let left = rect.right + 8;
    if (left + width > window.innerWidth - 8) left = Math.max(8, rect.left - width - 8);
    let top = rect.top - 2;
    if (top + maxHeight > window.innerHeight - 8) top = Math.max(8, window.innerHeight - 8 - maxHeight);
    return { left, top, width, maxHeight };
  }
  __name(popoverPosition, "popoverPosition");
  function SessionPopover({
    taskTitle,
    anchor,
    pinned,
    bindings,
    statuses,
    sessionTitle,
    onOpen,
    onOpenTask,
    onClose,
    onEnter,
    onLeave,
    onSessionMenu,
    placement = "side"
  }) {
    const root = (0, import_react2.useRef)(null);
    const [position, setPosition] = (0, import_react2.useState)(() => popoverPosition(anchor, placement));
    (0, import_react2.useEffect)(() => {
      const update = /* @__PURE__ */ __name(() => setPosition(popoverPosition(anchor, placement)), "update");
      update();
      window.addEventListener("resize", update);
      window.addEventListener("scroll", update, true);
      return () => {
        window.removeEventListener("resize", update);
        window.removeEventListener("scroll", update, true);
      };
    }, [anchor, placement]);
    (0, import_react2.useEffect)(() => {
      const element = root.current;
      if (!element) return;
      element.setAttribute("popover", "auto");
      const native = typeof element.showPopover === "function";
      if (native) {
        try {
          element.showPopover();
        } catch {
        }
      }
      const toggle = /* @__PURE__ */ __name((event) => {
        if (event.newState === "closed") onClose();
      }, "toggle");
      const escape = /* @__PURE__ */ __name((event) => {
        if (event.key !== "Escape") return;
        event.preventDefault();
        event.stopPropagation();
        onClose(true);
      }, "escape");
      const outside = /* @__PURE__ */ __name((event) => {
        const target = event.target;
        if (!target || root.current?.contains(target) || anchor.contains(target)) return;
        onClose(false);
      }, "outside");
      element.addEventListener("toggle", toggle);
      document.addEventListener("keydown", escape, true);
      if (!native) document.addEventListener("pointerdown", outside, true);
      return () => {
        element.removeEventListener("toggle", toggle);
        document.removeEventListener("keydown", escape, true);
        if (!native) document.removeEventListener("pointerdown", outside, true);
        if (native) {
          try {
            element.hidePopover();
          } catch {
          }
        }
      };
    }, [anchor, onClose]);
    (0, import_react2.useEffect)(() => {
      if (!pinned) return;
      const frame = requestAnimationFrame(
        () => root.current?.querySelector("[data-session-item]:not(:disabled)")?.focus()
      );
      return () => cancelAnimationFrame(frame);
    }, [pinned]);
    const move = /* @__PURE__ */ __name((direction) => {
      const items = [
        ...root.current?.querySelectorAll("[data-session-item]:not(:disabled)") ?? []
      ];
      if (!items.length) return;
      const index = items.indexOf(document.activeElement);
      items[(index + direction + items.length) % items.length].focus();
    }, "move");
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
      "div",
      {
        ref: root,
        className: "taskmd-session-popover",
        role: "dialog",
        "aria-label": `\u9009\u62E9\u4F1A\u8BDD\uFF1A${taskTitle}`,
        style: {
          left: position.left,
          top: position.top,
          width: position.width,
          maxHeight: position.maxHeight
        },
        onMouseEnter: onEnter,
        onMouseLeave: onLeave,
        onKeyDown: (event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            move(1);
          } else if (event.key === "ArrowUp") {
            event.preventDefault();
            move(-1);
          }
        },
        children: [
          bindings.map((binding) => {
            const status = statuses.get(binding.sessionId);
            const level = status ? levelOf(status) : "idle";
            const archived = !!status?.archived;
            return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
              "button",
              {
                type: "button",
                "data-session-item": true,
                className: "taskmd-session-popover-item",
                "aria-disabled": archived || void 0,
                title: archived ? "\u8BE5 Session \u5DF2\u5F52\u6863\uFF0C\u8BF7\u5148\u5728\u4F1A\u8BDD\u5217\u8868\u4E2D\u6062\u590D" : binding.sessionId,
                onContextMenu: (event) => sessionContextMenu(
                  event,
                  binding.sessionId,
                  sessionTitle(binding.sessionId, status),
                  onSessionMenu
                ),
                onKeyDown: (event) => sessionContextKey(
                  event,
                  binding.sessionId,
                  sessionTitle(binding.sessionId, status),
                  onSessionMenu
                ),
                onClick: () => {
                  if (!archived) onOpen(binding.sessionId);
                },
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `taskmd-session-dot is-${level}`, "aria-hidden": "true" }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "taskmd-session-popover-name", children: sessionTitle(binding.sessionId, status) }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `taskmd-session-popover-meta taskmd-status-text is-${level}`, children: archived ? "\u5DF2\u5F52\u6863" : status ? levelLabels[level] : "\u8BFB\u53D6\u4E2D\u2026" })
                ]
              },
              binding.sessionId
            );
          }),
          !bindings.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "taskmd-session-popover-empty", children: "\u8BE5\u4EFB\u52A1\u8FD8\u6CA1\u6709\u5173\u8054\u4F1A\u8BDD\u3002" }),
          onOpenTask && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "taskmd-session-popover-actions", children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
            "button",
            {
              type: "button",
              "data-session-item": true,
              className: "taskmd-session-popover-item",
              onClick: onOpenTask,
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "taskmd-session-popover-name", children: "\u67E5\u770B\u4EFB\u52A1\u6B63\u6587\u4E0E\u8BBE\u7F6E" }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "taskmd-session-popover-meta", children: "\u2197" })
              ]
            }
          ) })
        ]
      }
    );
  }
  __name(SessionPopover, "SessionPopover");

  // src/ui/task-outline.tsx
  var import_jsx_runtime2 = __toESM(require_jsx_runtime(), 1);
  function TaskOutline({
    state,
    port,
    selected,
    onSelect,
    onChanged,
    agent,
    sessions,
    onOpenSession,
    onOpenTask,
    popoverPlacement = "below"
  }) {
    const [collapsed, setCollapsed] = (0, import_react3.useState)(/* @__PURE__ */ new Set());
    const [query, setQuery] = (0, import_react3.useState)("");
    const [archived, setArchived] = (0, import_react3.useState)(false);
    const [title, setTitle] = (0, import_react3.useState)("");
    const [code, setCode] = (0, import_react3.useState)("");
    const [parent, setParent] = (0, import_react3.useState)("");
    const [busy, setBusy] = (0, import_react3.useState)(false);
    const [error, setError] = (0, import_react3.useState)("");
    const ids = (0, import_react3.useId)();
    const {
      picker,
      setPicker,
      clearHover,
      closePicker,
      scheduleClose,
      cancelClose,
      openPicker,
      hoverPicker
    } = useSessionPicker();
    const rows = outlineRows(state.tasks, collapsed, archived, query);
    const subtree = (0, import_react3.useMemo)(() => subtreeViews(state.tasks.map((record) => record.task), agent.views), [state, agent.views]);
    const pickerTask = picker ? state.tasks.find((record) => record.task.id === picker.taskId) : void 0;
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("nav", { "aria-label": "\u4EFB\u52A1\u5927\u7EB2", className: "taskmd-outline", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "taskmd-filters", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("label", { className: "taskmd-visually-hidden", htmlFor: `${ids}-search`, children: "\u641C\u7D22\u4EFB\u52A1" }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("input", { id: `${ids}-search`, type: "search", "aria-label": "\u641C\u7D22\u4EFB\u52A1", placeholder: "\u641C\u7D22\u4EFB\u52A1", value: query, onChange: (event) => setQuery(event.target.value) }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "taskmd-check", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("input", { type: "checkbox", checked: archived, onChange: (event) => setArchived(event.target.checked) }),
          "\u542B\u5F52\u6863"
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("details", { className: "taskmd-create", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("summary", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { "aria-hidden": "true", children: "\uFF0B" }),
          " \u65B0\u5EFA\u4EFB\u52A1"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("form", { onSubmit: (event) => {
          event.preventDefault();
          if (busy || !title.trim()) return;
          setBusy(true);
          setError("");
          void port.createTask({ title: title.trim(), parent: parent || null, ...code.trim() ? { code: code.trim() } : {} }).then(async (record) => {
            setTitle("");
            setCode("");
            await onChanged();
            onSelect(record.task.id);
          }).catch((cause) => setError(failure(cause))).finally(() => setBusy(false));
        }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("label", { htmlFor: `${ids}-title`, children: "\u4EFB\u52A1\u6807\u9898" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("input", { id: `${ids}-title`, "aria-label": "\u4EFB\u52A1\u6807\u9898", required: true, value: title, onChange: (event) => setTitle(event.target.value) }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("label", { htmlFor: `${ids}-code`, children: "\u4EE3\u53F7\uFF08\u53EF\u9009\uFF0C\u7559\u7A7A\u81EA\u52A8\u5206\u914D\uFF09" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("input", { id: `${ids}-code`, "aria-label": "\u4EFB\u52A1\u4EE3\u53F7", placeholder: "\u5982 AM0 \u6216 AM0.1", value: code, onChange: (event) => setCode(event.target.value) }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("label", { htmlFor: `${ids}-parent`, children: "\u7236\u4EFB\u52A1\uFF08\u53EF\u9009\uFF09" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("select", { id: `${ids}-parent`, value: parent, onChange: (event) => setParent(event.target.value), children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: "", children: "\u9876\u5C42\u4EFB\u52A1" }),
            state.tasks.filter((record) => !record.task.archived).map(({ task }) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: task.id, children: task.title }, task.id))
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { disabled: busy || !title.trim() || !state.settings.homeDirectory, children: "\u521B\u5EFA\u4EFB\u52A1" })
        ] })
      ] }),
      (error || agent.error) && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { role: "alert", className: "taskmd-error", children: error || agent.error }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("ul", { className: "taskmd-tree taskmd-outline-tree", children: rows.map(({ task, code: taskCode, depth, hasChildren }) => {
        const bindings = agent.bindingsByTask.get(task.id) ?? [];
        const boundStatuses = bindings.map((binding) => agent.statuses.get(binding.sessionId)).filter((status) => !!status);
        const badge = onOpenSession && bindings.length ? sessionBadge(boundStatuses, bindings.length) : void 0;
        const view = subtree.get(task.id);
        const chip = view ? chipLabel(view, view.statuses.length) : void 0;
        return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("li", { style: { "--task-depth": depth }, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
          "div",
          {
            className: `taskmd-outline-row${selected === task.id ? " is-selected" : ""}${task.archived ? " is-archived" : ""}`,
            onMouseEnter: (event) => {
              if (onOpenSession && bindings.length) hoverPicker(task.id, event.currentTarget);
            },
            onMouseLeave: () => {
              if (onOpenSession) scheduleClose();
            },
            children: [
              hasChildren ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", className: "taskmd-fold", "aria-label": `${collapsed.has(task.id) ? "\u5C55\u5F00" : "\u6536\u8D77"} ${task.title}`, "aria-expanded": !collapsed.has(task.id), onClick: () => setCollapsed((previous) => {
                const next = new Set(previous);
                if (next.has(task.id)) next.delete(task.id);
                else next.add(task.id);
                return next;
              }), children: collapsed.has(task.id) ? "\u25B8" : "\u25BE" }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "taskmd-fold", "aria-hidden": "true" }),
              taskCode && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "taskmd-code-badge", title: `\u4EFB\u52A1\u4EE3\u53F7\uFF1A${taskCode}`, children: taskCode }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { type: "button", className: "taskmd-outline-label", "aria-current": selected === task.id ? "page" : void 0, onClick: () => {
                clearHover();
                setPicker(void 0);
                onSelect(task.id);
              }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("strong", { children: task.title }),
                task.archived && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { children: "\u5DF2\u5F52\u6863" })
              ] }),
              badge ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                "button",
                {
                  type: "button",
                  className: `taskmd-session-badge is-${badge.level}`,
                  "aria-label": `${task.title} \u7684 ${bindings.length} \u4E2A\u4F1A\u8BDD${chip ? `\uFF0C${chip}` : ""}`,
                  title: chip ? `${chip} \xB7 ${bindings.length} \u4E2A\u4F1A\u8BDD` : `${bindings.length} \u4E2A\u4F1A\u8BDD`,
                  "aria-expanded": picker?.taskId === task.id,
                  onClick: (event) => {
                    event.stopPropagation();
                    openPicker(task.id, event.currentTarget, true);
                  },
                  children: badge.text
                }
              ) : chip && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: `taskmd-agent-chip is-${view.level}`, title: chip, children: chip })
            ]
          }
        ) }, task.id);
      }) }),
      !rows.length && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: "taskmd-empty-inline", children: query ? "\u6CA1\u6709\u5339\u914D\u7684\u4EFB\u52A1\u3002" : "\u4ECE\u65B0\u5EFA\u4EFB\u52A1\u5F00\u59CB\uFF0C\u6B63\u6587\u4FDD\u5B58\u5728 Home\u3002" }),
      onOpenSession && picker && pickerTask && typeof document !== "undefined" && (0, import_react_dom.createPortal)(
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          SessionPopover,
          {
            taskTitle: pickerTask.task.title,
            anchor: picker.anchor,
            pinned: picker.pinned,
            bindings: agent.bindingsByTask.get(picker.taskId) ?? [],
            statuses: agent.statuses,
            sessionTitle: (sessionId, status) => sessions ? sessionLabel(sessions, sessionId, status) : status?.title || sessionId,
            onOpen: (sessionId) => {
              setPicker(void 0);
              onOpenSession(picker.taskId, sessionId);
            },
            onOpenTask: onOpenTask ? () => {
              setPicker(void 0);
              onOpenTask(picker.taskId);
            } : void 0,
            onEnter: cancelClose,
            onLeave: scheduleClose,
            onClose: closePicker,
            placement: popoverPlacement
          }
        ),
        document.body
      )
    ] });
  }
  __name(TaskOutline, "TaskOutline");

  // src/ui/taskmd-app.tsx
  var import_react8 = __toESM(require_react(), 1);

  // src/ui/task-editor.tsx
  var import_react5 = __toESM(require_react(), 1);

  // src/ui/markdown-preview.tsx
  var import_react4 = __toESM(require_react(), 1);
  var import_jsx_runtime3 = __toESM(require_jsx_runtime(), 1);
  function AttachmentView({ href, label, image, taskId, port }) {
    const [attachment, setAttachment] = (0, import_react4.useState)();
    const [error, setError] = (0, import_react4.useState)("");
    const [opened, setOpened] = (0, import_react4.useState)(image);
    (0, import_react4.useEffect)(() => {
      if (!opened) return;
      let active = true;
      void port.readAttachment(taskId, href).then((value) => {
        if (active) setAttachment(value);
      }, (cause) => {
        if (active) setError(failure(cause));
      });
      return () => {
        active = false;
      };
    }, [port, taskId, href, opened]);
    const content = attachment?.dataUrl ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("img", { src: attachment.dataUrl, alt: label, loading: "lazy" }) : attachment?.content !== void 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("code", { className: "taskmd-attachment-text", tabIndex: 0, role: "region", "aria-label": label, children: attachment.content }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: error || "\u6B63\u5728\u8BFB\u53D6\u9644\u4EF6\u2026" });
    return image ? content : /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: "taskmd-attachment", children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { onClick: () => setOpened((value) => !value), "aria-expanded": opened, children: label }),
      opened && content
    ] });
  }
  __name(AttachmentView, "AttachmentView");
  function MarkdownPreview({ text, taskId, port }) {
    const lines = text.replace(/\r\n?/g, "\n").split("\n");
    const blocks = [];
    let index = 0;
    let key = 0;
    const inline = /* @__PURE__ */ __name((value) => {
      const result = [];
      const pattern = /(`[^`]+`|\*\*[^*]+\*\*|!?\[[^\]]*\]\([^)]+\))/g;
      let cursor = 0;
      for (const match of value.matchAll(pattern)) {
        if (match.index > cursor) result.push(value.slice(cursor, match.index));
        const token = match[0];
        if (token.startsWith("`")) result.push(/* @__PURE__ */ (0, import_jsx_runtime3.jsx)("code", { children: token.slice(1, -1) }, `c${key++}`));
        else if (token.startsWith("**")) result.push(/* @__PURE__ */ (0, import_jsx_runtime3.jsx)("strong", { children: token.slice(2, -2) }, `b${key++}`));
        else {
          const link = /^(!?)\[([^\]]*)\]\(([^)]+)\)$/.exec(token);
          const href = link?.[3]?.trim() ?? "";
          const image = link?.[1] === "!";
          const label = link?.[2] ?? token;
          const relative = !!href && !/^(?:[a-z][a-z\d+.-]*:|\/|#)/i.test(href);
          if (/^https?:\/\//i.test(href)) result.push(image ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("img", { src: href, alt: label, loading: "lazy" }, `i${key++}`) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("a", { href, target: "_blank", rel: "noreferrer", children: label }, `l${key++}`));
          else if (relative && taskId && port) result.push(/* @__PURE__ */ (0, import_jsx_runtime3.jsx)(AttachmentView, { href, label, image, taskId, port }, `${taskId}:${href}:${key++}`));
          else result.push(label);
        }
        cursor = match.index + token.length;
      }
      if (cursor < value.length) result.push(value.slice(cursor));
      return result;
    }, "inline");
    while (index < lines.length) {
      const line = lines[index];
      if (!line.trim()) {
        index += 1;
        continue;
      }
      const fence = /^```/.exec(line);
      if (fence) {
        const body = [];
        index += 1;
        while (index < lines.length && !/^```/.test(lines[index])) body.push(lines[index++]);
        index += 1;
        blocks.push(/* @__PURE__ */ (0, import_jsx_runtime3.jsx)("pre", { tabIndex: 0, role: "region", "aria-label": "\u4EE3\u7801\u5757", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("code", { children: body.join("\n") }) }, `f${key++}`));
        continue;
      }
      const heading = /^(#{1,6})\s+(.*)$/.exec(line);
      if (heading) {
        const level = Math.min(heading[1].length, 4);
        const Tag = `h${level}`;
        blocks.push(/* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Tag, { children: inline(heading[2]) }, `h${key++}`));
        index += 1;
        continue;
      }
      const bullet = /^\s*[-*+]\s+(.*)$/.exec(line);
      if (bullet) {
        const items = [];
        while (index < lines.length) {
          const next = /^\s*[-*+]\s+(.*)$/.exec(lines[index]);
          if (!next) break;
          items.push(next[1]);
          index += 1;
        }
        blocks.push(/* @__PURE__ */ (0, import_jsx_runtime3.jsx)("ul", { children: items.map((item, itemIndex) => /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("li", { children: inline(item) }, itemIndex)) }, `u${key++}`));
        continue;
      }
      const ordered = /^\s*\d+[.)]\s+(.*)$/.exec(line);
      if (ordered) {
        const items = [];
        while (index < lines.length) {
          const next = /^\s*\d+[.)]\s+(.*)$/.exec(lines[index]);
          if (!next) break;
          items.push(next[1]);
          index += 1;
        }
        blocks.push(/* @__PURE__ */ (0, import_jsx_runtime3.jsx)("ol", { children: items.map((item, itemIndex) => /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("li", { children: inline(item) }, itemIndex)) }, `o${key++}`));
        continue;
      }
      const paragraph = [line];
      index += 1;
      while (index < lines.length) {
        const next = lines[index];
        if (!next.trim() || /^(#{1,6})\s+|^\s*[-*+]\s+|^\s*\d+[.)]\s+|^```/.test(next)) break;
        paragraph.push(next);
        index += 1;
      }
      blocks.push(/* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { children: inline(paragraph.join(" ")) }, `p${key++}`));
    }
    return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "taskmd-md", children: blocks.length ? blocks : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "taskmd-muted", children: "\u65E0\u6B63\u6587" }) });
  }
  __name(MarkdownPreview, "MarkdownPreview");

  // src/ui/task-editing.ts
  var memory = /* @__PURE__ */ new Map();
  var listeners = /* @__PURE__ */ new Map();
  function subscribeLocal(key, listener) {
    const bucket = listeners.get(key) ?? /* @__PURE__ */ new Set();
    bucket.add(listener);
    listeners.set(key, bucket);
    return () => {
      bucket.delete(listener);
      if (!bucket.size) listeners.delete(key);
    };
  }
  __name(subscribeLocal, "subscribeLocal");
  var draftKey = /* @__PURE__ */ __name((record) => `taskmd:0.3:draft:${record.task.id}`, "draftKey");
  function loadLocal(key) {
    if (memory.has(key)) return memory.get(key);
    try {
      const raw = globalThis.sessionStorage?.getItem(key);
      return raw ? JSON.parse(raw) : void 0;
    } catch {
      return;
    }
  }
  __name(loadLocal, "loadLocal");
  function storeLocal(key, value) {
    memory.set(key, value);
    const notify = /* @__PURE__ */ __name(() => {
      for (const listener of listeners.get(key) ?? []) listener();
    }, "notify");
    try {
      if (typeof sessionStorage === "undefined") return false;
      if (value === void 0) sessionStorage.removeItem(key);
      else sessionStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    } finally {
      notify();
    }
  }
  __name(storeLocal, "storeLocal");
  function readDraft(record) {
    const value = loadLocal(draftKey(record));
    return value && typeof value.body === "string" && typeof value.baseBody === "string" && typeof value.version === "string" ? value : void 0;
  }
  __name(readDraft, "readDraft");
  var isVersionConflict = /* @__PURE__ */ __name((cause) => !!cause && typeof cause === "object" && "code" in cause && cause.code === "version_conflict", "isVersionConflict");

  // src/ui/task-editor.tsx
  var import_jsx_runtime4 = __toESM(require_jsx_runtime(), 1);
  function useBodyDraft(record, port, onChanged) {
    const [draft, setDraft] = (0, import_react5.useState)(() => readDraft(record));
    const current = (0, import_react5.useRef)(draft);
    const [latest, setLatest] = (0, import_react5.useState)(record);
    const latestRef = (0, import_react5.useRef)(record);
    const [busy, setBusy] = (0, import_react5.useState)(false);
    const locked = (0, import_react5.useRef)(false);
    const [error, setError] = (0, import_react5.useState)("");
    const [storageWarning, setStorageWarning] = (0, import_react5.useState)(false);
    (0, import_react5.useEffect)(() => {
      setLatest(record);
      latestRef.current = record;
    }, [record]);
    (0, import_react5.useEffect)(() => subscribeLocal(draftKey(record), () => {
      const next = readDraft(record);
      current.current = next;
      setDraft(next);
    }), [record.task.id]);
    const persist = /* @__PURE__ */ __name((value) => {
      current.current = value;
      setDraft(value);
      setStorageWarning(!storeLocal(draftKey(record), value));
    }, "persist");
    const dirty = !!draft;
    const conflict = !!draft && latest.task.body !== draft.baseBody && latest.version !== draft.version;
    (0, import_react5.useEffect)(() => {
      if (!dirty || typeof window === "undefined") return;
      const prevent = /* @__PURE__ */ __name((event) => {
        event.preventDefault();
        event.returnValue = "";
      }, "prevent");
      window.addEventListener("beforeunload", prevent);
      return () => window.removeEventListener("beforeunload", prevent);
    }, [dirty]);
    const change = /* @__PURE__ */ __name((body) => {
      const base = current.current ?? { body: latestRef.current.task.body, baseBody: latestRef.current.task.body, version: latestRef.current.version };
      const changedBase = latestRef.current.task.body !== base.baseBody;
      persist(!locked.current && !changedBase && body === base.baseBody ? void 0 : { ...base, body });
    }, "change");
    const save = /* @__PURE__ */ __name(async () => {
      if (locked.current) throw new Error("\u6B63\u6587\u6B63\u5728\u4FDD\u5B58\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002");
      const snapshot = current.current;
      if (!snapshot) return latestRef.current;
      const base = latestRef.current;
      if (base.task.body !== snapshot.baseBody && base.version !== snapshot.version) throw new Error("\u6B63\u6587\u5DF2\u88AB\u5916\u90E8\u4FEE\u6539\uFF0C\u8BF7\u5148\u6838\u5BF9\u51B2\u7A81\uFF1B\u8349\u7A3F\u5DF2\u4FDD\u7559\u3002");
      locked.current = true;
      setBusy(true);
      setError("");
      try {
        const saved = await port.updateTask(record.task.id, { body: snapshot.body }, base.version);
        latestRef.current = saved;
        setLatest(saved);
        const pending = readDraft(record);
        if (pending?.body === snapshot.body) persist(void 0);
        else if (pending) persist({ ...pending, baseBody: saved.task.body, version: saved.version });
        await onChanged();
        return saved;
      } catch (cause) {
        setError(failure(cause));
        if (isVersionConflict(cause)) {
          try {
            const next = await port.readTask(record.task.id);
            latestRef.current = next;
            setLatest(next);
          } catch {
          }
        }
        throw cause;
      } finally {
        locked.current = false;
        setBusy(false);
      }
    }, "save");
    return {
      body: draft?.body ?? latest.task.body,
      dirty,
      conflict,
      busy,
      error,
      storageWarning,
      latest,
      change,
      save,
      rebase: /* @__PURE__ */ __name(() => {
        if (current.current) persist({ ...current.current, baseBody: latest.task.body, version: latest.version });
        setError("");
      }, "rebase"),
      discard: /* @__PURE__ */ __name(() => {
        persist(void 0);
        setError("");
      }, "discard")
    };
  }
  __name(useBodyDraft, "useBodyDraft");
  function TaskEditor({ editor, port, record }) {
    const [editing, setEditing] = (0, import_react5.useState)(editor.dirty);
    const id = (0, import_react5.useId)();
    return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("section", { className: "taskmd-body", "aria-label": "\u4EFB\u52A1\u6B63\u6587", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "taskmd-toolbar taskmd-editor-toolbar", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "taskmd-editor-tabs", role: "group", "aria-label": "\u6B63\u6587\u89C6\u56FE", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { type: "button", "aria-pressed": !editing, onClick: () => setEditing(false), children: "\u9605\u8BFB" }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { type: "button", "aria-pressed": editing, onClick: () => setEditing(true), children: "\u7F16\u8F91\u6B63\u6587" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { className: `taskmd-save-indicator${editor.dirty ? " is-dirty" : ""}`, role: "status", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "taskmd-save-dot", "aria-hidden": "true" }),
          editor.busy ? "\u6B63\u5728\u4FDD\u5B58\u2026" : editor.dirty ? "\u8349\u7A3F\u672A\u4FDD\u5B58" : "\u5DF2\u4FDD\u5B58"
        ] }),
        editor.dirty && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { type: "button", className: "taskmd-save-button", disabled: editor.busy || editor.conflict, onClick: () => void editor.save().catch(() => {
        }), children: "\u4FDD\u5B58\u6B63\u6587" })
      ] }),
      editor.storageWarning && editor.dirty && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { className: "taskmd-muted", children: "\u8349\u7A3F\u6682\u5B58\u5728\u5F53\u524D\u9875\u9762\u5185\u5B58\u4E2D\uFF1B\u5173\u95ED\u9875\u9762\u524D\u8BF7\u4FDD\u5B58\u3002" }),
      editor.error && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { role: "alert", className: "taskmd-error", children: editor.error }),
      editor.conflict && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "taskmd-conflict", role: "alert", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { children: "\u6587\u4EF6\u6B63\u6587\u5DF2\u53D8\u5316\u3002\u4F60\u7684\u8349\u7A3F\u4FDD\u7559\u5728\u4E0B\u65B9\uFF0C\u8BF7\u6838\u5BF9\u6700\u65B0\u6B63\u6587\u5E76\u5408\u5E76\u540E\u4FDD\u5B58\u3002" }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("details", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("summary", { children: "\u67E5\u770B\u78C1\u76D8\u4E0A\u7684\u6700\u65B0\u6B63\u6587" }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("pre", { tabIndex: 0, "aria-label": "\u6700\u65B0\u6B63\u6587", children: editor.latest.task.body })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { onClick: editor.rebase, children: "\u5DF2\u6838\u5BF9\uFF0C\u4EE5\u6700\u65B0\u7248\u672C\u4E3A\u57FA\u7840\u4FDD\u7559\u8349\u7A3F" })
      ] }),
      editing ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("label", { htmlFor: id, children: "Markdown \u6B63\u6587" }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("textarea", { id, "aria-label": "Markdown \u6B63\u6587", value: editor.body, onChange: (event) => editor.change(event.target.value), spellCheck: false })
      ] }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(MarkdownPreview, { text: editor.body, taskId: record.task.id, port }),
      editor.dirty && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("details", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("summary", { children: "\u8349\u7A3F\u64CD\u4F5C" }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { disabled: editor.busy, onClick: editor.discard, children: "\u4E22\u5F03\u8349\u7A3F\uFF0C\u4F7F\u7528\u5DF2\u4FDD\u5B58\u6B63\u6587" })
      ] })
    ] });
  }
  __name(TaskEditor, "TaskEditor");

  // src/ui/task-properties.tsx
  var import_react6 = __toESM(require_react(), 1);
  var import_jsx_runtime5 = __toESM(require_jsx_runtime(), 1);
  function TaskProperties({ record, state, port, onChanged }) {
    const task = record.task;
    const [title, setTitle] = (0, import_react6.useState)(task.title);
    const [code, setCode] = (0, import_react6.useState)(task.code ?? "");
    const [parent, setParent] = (0, import_react6.useState)(task.parent ?? "");
    const [order, setOrder] = (0, import_react6.useState)(String(task.order));
    const previous = (0, import_react6.useRef)(task);
    (0, import_react6.useEffect)(() => {
      const before = previous.current;
      setTitle((value) => value === before.title ? task.title : value);
      setCode((value) => value === (before.code ?? "") ? task.code ?? "" : value);
      setParent((value) => value === (before.parent ?? "") ? task.parent ?? "" : value);
      setOrder((value) => value === String(before.order) ? String(task.order) : value);
      previous.current = task;
    }, [task]);
    const [busy, setBusy] = (0, import_react6.useState)(false);
    const [error, setError] = (0, import_react6.useState)("");
    const id = (0, import_react6.useId)();
    const tasks = state.tasks.map((item) => item.task);
    const effectiveCode = (0, import_react6.useMemo)(() => resolveTaskCodes(tasks).get(task.id) ?? "", [tasks, task.id]);
    const excluded = descendants(tasks, task.id);
    const update = /* @__PURE__ */ __name(async (changes) => {
      if (busy) return;
      setBusy(true);
      setError("");
      try {
        await port.updateTask(task.id, changes, record.version);
        await onChanged();
      } catch (cause) {
        setError(failure(cause));
        await onChanged();
      } finally {
        setBusy(false);
      }
    }, "update");
    const move = /* @__PURE__ */ __name((direction) => {
      try {
        const next = movedOrder(tasks, task.id, direction);
        if (next !== void 0) void update({ order: next });
      } catch (cause) {
        setError(failure(cause));
      }
    }, "move");
    return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("details", { className: "taskmd-properties", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("summary", { children: "\u4EFB\u52A1\u8BBE\u7F6E" }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("form", { onSubmit: (event) => {
        event.preventDefault();
        if (!title.trim() || !Number.isFinite(Number(order))) return;
        const changes = {};
        if (title !== task.title) changes.title = title.trim();
        if (code.trim() !== (task.code ?? "")) changes.code = code.trim();
        if ((parent || null) !== task.parent) changes.parent = parent || null;
        if (Number(order) !== task.order) changes.order = Number(order);
        if (Object.keys(changes).length) void update(changes);
      }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("label", { htmlFor: `${id}-title`, children: "\u6807\u9898" }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("input", { id: `${id}-title`, required: true, value: title, onChange: (event) => setTitle(event.target.value) }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("label", { htmlFor: `${id}-code`, children: "\u4EE3\u53F7\uFF08\u7559\u7A7A\u6062\u590D\u81EA\u52A8\u5206\u914D\uFF09" }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("input", { id: `${id}-code`, value: code, placeholder: effectiveCode ? `\u81EA\u52A8\uFF1A${effectiveCode}` : "\u5982 AM0 \u6216 AM0.1", onChange: (event) => setCode(event.target.value) }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("label", { htmlFor: `${id}-parent`, children: "\u7236\u4EFB\u52A1" }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("select", { id: `${id}-parent`, value: parent, onChange: (event) => setParent(event.target.value), children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("option", { value: "", children: "\u9876\u5C42\u4EFB\u52A1" }),
          tasks.filter((item) => !excluded.has(item.id)).map((item) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("option", { value: item.id, children: item.title }, item.id))
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("label", { htmlFor: `${id}-order`, children: "\u540C\u7EA7\u6392\u5E8F\u503C" }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("input", { id: `${id}-order`, type: "number", step: "any", required: true, value: order, onChange: (event) => setOrder(event.target.value) }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { disabled: busy || !title.trim(), children: "\u4FDD\u5B58\u4EFB\u52A1\u8BBE\u7F6E" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "taskmd-toolbar", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { disabled: busy, onClick: () => move(-1), children: "\u4E0A\u79FB" }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { disabled: busy, onClick: () => move(1), children: "\u4E0B\u79FB" })
      ] }),
      error && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { role: "alert", className: "taskmd-error", children: error })
    ] });
  }
  __name(TaskProperties, "TaskProperties");

  // src/ui/settings.tsx
  var import_react7 = __toESM(require_react(), 1);
  var import_jsx_runtime6 = __toESM(require_jsx_runtime(), 1);
  function HomeConfiguration({
    settings,
    port,
    sessions,
    onChanged,
    workspaceLabel = "DSH \u5DE5\u4F5C\u533A",
    showInboxHint = true
  }) {
    const [workspaceId, setWorkspaceId] = (0, import_react7.useState)(settings.homeWorkspaceId ?? (settings.homeDirectory || ""));
    const [directory, setDirectory] = (0, import_react7.useState)(settings.tasksDirectory);
    const [busy, setBusy] = (0, import_react7.useState)(false);
    const [error, setError] = (0, import_react7.useState)("");
    const workspaces = useWorkspaces(sessions);
    const id = (0, import_react7.useId)();
    const configuredWorkspaceId = settings.homeWorkspaceId ?? (settings.homeDirectory || "");
    const hasConfiguredOption = !settings.homeDirectory || !configuredWorkspaceId || workspaces.items.some(
      (item) => item.workspaceId === configuredWorkspaceId
    );
    const options = hasConfiguredOption ? workspaces.items : [{
      workspaceId: configuredWorkspaceId,
      path: settings.homeDirectory,
      title: settings.homeDirectory.split(/[\\/]/).filter(Boolean).pop() || settings.homeDirectory
    }, ...workspaces.items];
    return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("details", { open: !settings.homeDirectory, className: "taskmd-settings", children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("summary", { children: "Home \u8BBE\u7F6E" }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { className: "taskmd-muted", children: "\u4EFB\u52A1\u7EDF\u4E00\u4FDD\u5B58\u5728\u56FA\u5B9A\u7684 Home\uFF1B\u5207\u6362 Session \u4E0D\u4F1A\u5207\u6362 Home\u3002" }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("form", { onSubmit: (event) => {
        event.preventDefault();
        if (busy) return;
        const workspace = options.find((item) => item.workspaceId === workspaceId);
        if (!workspace) {
          setError(`\u8BF7\u9009\u62E9${workspaceLabel}\u4F5C\u4E3A Home\u3002`);
          return;
        }
        setBusy(true);
        setError("");
        void port.configure({ homeDirectory: workspace.path, homeWorkspaceId: workspace.workspaceId, tasksDirectory: directory.trim() || "tasks" }).then(onChanged).catch((cause) => setError(failure(cause))).finally(() => setBusy(false));
      }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("label", { htmlFor: `${id}-home`, children: "Home \u5DE5\u4F5C\u533A" }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("select", { id: `${id}-home`, required: true, value: workspaceId, onChange: (event) => setWorkspaceId(event.target.value), children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("option", { value: "", children: [
            "\u9009\u62E9",
            workspaceLabel
          ] }),
          options.map((item) => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("option", { value: item.workspaceId, children: [
            item.title,
            " \xB7 ",
            item.path
          ] }, item.workspaceId))
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("label", { htmlFor: `${id}-directory`, children: "Home \u5185\u7684\u4EFB\u52A1\u76EE\u5F55" }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("input", { id: `${id}-directory`, value: directory, required: true, onChange: (event) => setDirectory(event.target.value) }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { disabled: busy || !workspaceId, children: "\u4FDD\u5B58 Home \u8BBE\u7F6E" })
      ] }),
      showInboxHint && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("p", { className: "taskmd-muted", children: [
        "\u5C06 JSON \u4F1A\u8BDD\u8BF7\u6C42\u653E\u5165 ",
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("code", { children: [
          directory.trim() || "tasks",
          "/inbox/"
        ] }),
        "\uFF0C\u4F1A\u81EA\u52A8\u521B\u5EFA\u4E00\u4E2A Session\uFF08\u53EF\u6307\u5B9A\u4ED3\u5E93\u3001Agent preset\u3001\u6A21\u578B\u3001\u521D\u59CB Prompt \u548C\u53EF\u9009\u4EFB\u52A1\u7ED1\u5B9A\uFF09\u3002"
      ] }),
      (error || workspaces.error) && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { role: "alert", className: "taskmd-error", children: error || workspaces.error }),
      workspaces.error && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { onClick: workspaces.refresh, children: "\u91CD\u8BD5\u8BFB\u53D6\u5DE5\u4F5C\u533A" })
    ] });
  }
  __name(HomeConfiguration, "HomeConfiguration");

  // src/ui/styles.ts
  var styles = `
/* taskmd uses the Host's theme tokens so light, dark and forced-colors stay native. */
.taskmd-app{
  --tm-text:var(--dsw-alias-label-primary,CanvasText);
  --tm-muted:var(--dsw-alias-label-secondary,color-mix(in srgb,CanvasText 62%,transparent));
  --tm-faint:var(--dsw-alias-label-caption,color-mix(in srgb,CanvasText 46%,transparent));
  --tm-border:var(--dsw-alias-border-l1,color-mix(in srgb,CanvasText 15%,transparent));
  --tm-border-strong:var(--dsw-alias-border-l2,color-mix(in srgb,CanvasText 28%,transparent));
  --tm-accent:var(--dsw-alias-brand-primary,#557ee8);
  --tm-ok:var(--dsw-alias-state-success-primary,#2e9e5b);
  --tm-warn:var(--dsw-alias-state-warn-primary,#d98a00);
  --tm-err:var(--dsw-alias-state-error-primary,#d0453b);
  --tm-run:#2f7de1;
  --tm-surface:var(--dsw-alias-bg-layer-1,Canvas);
  --tm-surface-2:var(--dsw-alias-bg-layer-2,color-mix(in srgb,Canvas 96%,CanvasText));
  --tm-hover:color-mix(in srgb,var(--tm-text) 6%,transparent);
  --tm-accent-soft:color-mix(in srgb,var(--tm-accent) 12%,transparent);
  color:var(--tm-text);
  background:transparent;
  font:13px/1.5 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
  min-width:0;
  height:100%;
  box-sizing:border-box;
  container:taskmd / inline-size;
}
.taskmd-app *{box-sizing:border-box}
.taskmd-app :where(button,input,select,textarea){font:inherit;color:inherit;background:color-mix(in srgb,var(--tm-surface) 72%,transparent);border:1px solid var(--tm-border);border-radius:7px;padding:5px 9px;min-height:30px;max-width:100%}
.taskmd-app :where(button){cursor:pointer;transition:background-color 140ms ease-out,border-color 140ms ease-out,scale 140ms ease-out}
.taskmd-app :where(button:hover:not(:disabled)){background:var(--tm-hover);border-color:var(--tm-border-strong)}
.taskmd-app :where(button:active:not(:disabled)){scale:.98}
.taskmd-app :where(button:disabled){opacity:.45;cursor:default}
.taskmd-app :where(input:not([type=checkbox]),select){width:100%}
.taskmd-app :where(input,select,textarea):focus-visible,.taskmd-app :where(button,summary):focus-visible{outline:2px solid var(--tm-accent);outline-offset:2px}
.taskmd-app :where(input,select,textarea){outline-color:var(--tm-accent)}
.taskmd-app :where(input,select,textarea)::placeholder{color:var(--tm-muted)}
.taskmd-app :where(button:focus-visible){position:relative;z-index:1}
.taskmd-app :where(label){display:block;font-size:12px;color:var(--tm-muted);margin:8px 0 4px}
.taskmd-app :where(fieldset){border:1px solid var(--tm-border);border-radius:8px;padding:10px;min-width:0}
.taskmd-app :where(legend){font-size:12px;color:var(--tm-muted);padding-inline:4px}
.taskmd-app :where(details){border-top:1px solid var(--tm-border);padding:8px 0}
.taskmd-app :where(details:first-child){border-top:0}
.taskmd-app :where(summary){cursor:pointer;min-height:28px;display:flex;align-items:center;gap:6px;font-size:12px;color:var(--tm-muted);list-style:none}
.taskmd-app :where(summary)::-webkit-details-marker{display:none}
.taskmd-app :where(summary):hover{color:var(--tm-text)}
.taskmd-app :where(summary)::before{content:"";width:0;height:0;border-inline-start:4px solid currentColor;border-block:3.5px solid transparent;flex:none;transition:rotate 150ms ease-out}
.taskmd-app :where(details[open])>:where(summary)::before{rotate:90deg}
.taskmd-app :where(h2,h3,h4){color:var(--tm-text);margin:0 0 8px;line-height:1.3}
.taskmd-app :where(h2){font-size:18px;font-weight:650;letter-spacing:-.01em}
.taskmd-app :where(h3){font-size:14px;font-weight:600}
.taskmd-app :where(p){margin:8px 0;overflow-wrap:anywhere}
.taskmd-app :where(ul){padding-inline-start:18px}
.taskmd-app :where(li){overflow-wrap:anywhere}
.taskmd-muted{color:var(--tm-muted)}
.taskmd-home{color:var(--tm-muted);font-size:10.5px;line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.taskmd-error{color:var(--tm-err);white-space:pre-wrap;font-size:12px}
.taskmd-danger{color:var(--tm-err)}
.taskmd-visually-hidden:where(:not(:focus-within,:active)){position:absolute!important;clip-path:inset(50%)!important;overflow:hidden!important;width:1px!important;height:1px!important;margin:-1px!important;padding:0!important;border:0!important;white-space:nowrap!important}
.taskmd-inline-button{border:0!important;background:none!important;color:var(--tm-accent)!important;padding:0 4px!important;min-height:22px!important;text-decoration:underline;text-underline-offset:2px;font-size:inherit!important}
.taskmd-count{display:inline-flex;align-items:center;justify-content:center;min-width:20px;height:20px;padding:0 6px;border-radius:999px;background:var(--tm-hover);color:var(--tm-muted);font-size:10.5px;font-variant-numeric:tabular-nums}
.taskmd-code-badge{display:inline-flex;align-items:center;justify-content:center;flex:none;height:18px;padding:0 5px;border:1px solid color-mix(in srgb,var(--tm-accent) 42%,var(--tm-border-strong));border-radius:4px;background:color-mix(in srgb,var(--tm-accent) 9%,transparent);color:var(--tm-text);font:600 10.5px/1 ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;letter-spacing:.01em;white-space:nowrap}
.taskmd-outline-row.is-archived .taskmd-code-badge,.taskmd-nav-row.is-archived .taskmd-code-badge{opacity:.55;border-color:var(--tm-border);background:transparent}
.taskmd-detail-eyebrow-row{display:flex;align-items:center;gap:6px;margin-bottom:4px}
.taskmd-detail-eyebrow-row .taskmd-eyebrow{margin-bottom:0}
.taskmd-check{display:flex!important;align-items:center;gap:6px;margin:0!important;font-size:11px!important;color:var(--tm-muted)!important}
.taskmd-check input{accent-color:var(--tm-accent);min-height:18px;margin:0}

/* Agent status: one shared visual language for header summaries, task chips and session dots. */
.taskmd-agent-summary{display:flex;align-items:center;gap:4px;flex-wrap:wrap;min-width:0}
.taskmd-agent-summary-label{font-size:10px;font-weight:650;letter-spacing:.06em;text-transform:uppercase;color:var(--tm-muted);margin-inline-end:2px}
.taskmd-agent-pill{display:inline-flex;align-items:center;gap:4px;border:1px solid transparent;border-radius:999px;padding:1px 7px;font-size:10.5px;line-height:1.5;white-space:nowrap;font-variant-numeric:tabular-nums}
.taskmd-agent-pill.is-attention{color:var(--tm-warn);background:color-mix(in srgb,var(--tm-warn) 12%,transparent)}
.taskmd-agent-pill.is-running{color:var(--tm-run);background:color-mix(in srgb,var(--tm-run) 12%,transparent)}
.taskmd-agent-pill.is-fresh{color:var(--tm-ok);background:color-mix(in srgb,var(--tm-ok) 12%,transparent)}
.taskmd-agent-pill.is-running [aria-hidden=true]{animation:taskmd-pulse 1.2s ease-in-out infinite}
.taskmd-agent-idle{font-size:10.5px;color:var(--tm-muted)}
/* Status text shares the dot's level colors: warn/attention, run/running, ok/fresh. */
.taskmd-status-text.is-attention,.taskmd-status-text.is-archived{color:var(--tm-warn)}
.taskmd-status-text.is-running{color:var(--tm-run)}
.taskmd-status-text.is-fresh{color:var(--tm-ok)}
.taskmd-status-text.is-idle,.taskmd-status-text.is-blank,.taskmd-status-text.is-missing{color:var(--tm-muted)}
.taskmd-agent-chip{display:inline-flex;align-items:center;flex:none;max-width:104px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;border-radius:999px;padding:1px 6px;font-size:10px;line-height:1.6;background:var(--tm-hover);color:var(--tm-muted)}
.taskmd-agent-chip.is-attention{color:var(--tm-warn);background:color-mix(in srgb,var(--tm-warn) 12%,transparent)}
.taskmd-agent-chip.is-running{color:var(--tm-run);background:color-mix(in srgb,var(--tm-run) 12%,transparent)}
.taskmd-agent-chip.is-fresh{color:var(--tm-ok);background:color-mix(in srgb,var(--tm-ok) 12%,transparent)}

/* Left navigation rail and its compact sidebar form. */
.taskmd-left-rail-wrap{display:flex;flex-direction:column;align-items:center;gap:4px;padding:6px 4px}
.taskmd-rail-button{width:34px;min-width:34px;height:34px;display:grid;place-items:center;border-color:transparent!important;background:transparent!important;font-size:17px;color:var(--tm-muted)}
.taskmd-rail-button:hover{background:var(--tm-hover)!important;color:var(--tm-text)}
.taskmd-left-sidebar{padding:0;display:flex;flex-direction:column;overflow:hidden;height:100%;min-height:calc(100cqh - 152px);max-height:calc(100cqh - 152px);background:transparent}
.taskmd-left-header{display:flex;align-items:center;gap:5px;padding:8px 8px 3px;flex:none;min-width:0}
.taskmd-left-brand{display:flex;align-items:center;gap:6px;min-width:0;flex:1}
.taskmd-left-brand h2{margin:0;font-size:13px;font-weight:650;letter-spacing:.01em;white-space:nowrap}
.taskmd-left-tools{display:flex;align-items:center;gap:0;flex:none}
.taskmd-icon-button{width:24px;min-width:24px;height:24px;min-height:24px!important;padding:0!important;border-color:transparent!important;background:transparent!important;color:var(--tm-muted);font-size:14px;display:grid;place-items:center}
.taskmd-icon-button:hover{background:var(--tm-hover)!important;color:var(--tm-text)}
.taskmd-text-button{min-height:24px!important;padding:1px 6px!important;border-color:transparent!important;background:transparent!important;font-size:10.5px!important;color:var(--tm-muted)}
.taskmd-text-button:hover{background:var(--tm-hover)!important;color:var(--tm-text)}
/* Cross-task active Sessions: the compact inbox above the outline. */
.taskmd-left-active{flex:none;padding:0 8px 4px;border-bottom:1px solid var(--tm-border);margin-bottom:3px}
.taskmd-left-active-head{display:flex;align-items:center;gap:3px;min-height:22px;min-width:0}
.taskmd-left-active-head strong{font-size:11px;font-weight:600;flex:none}
.taskmd-left-active-head .taskmd-agent-pill{padding:0 5px;font-size:9.5px;line-height:1.5}
.taskmd-left-active-head .taskmd-nav-fold{height:20px;min-height:20px!important}
.taskmd-left-active-head .taskmd-muted{margin-inline-start:auto;font-size:9.5px;font-variant-numeric:tabular-nums}
.taskmd-left-active-list{display:flex;flex-direction:column;gap:1px;max-height:132px;overflow:auto;scrollbar-gutter:stable;padding:1px 0}
.taskmd-active-session{display:flex;align-items:center;gap:6px;width:100%;min-width:0;min-height:24px;padding:1px 4px!important;border:0!important;border-radius:6px;background:transparent!important;text-align:start}
.taskmd-active-session:hover{background:var(--tm-hover)!important}
.taskmd-active-session-title{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11.5px}
.taskmd-active-session-meta{flex:none;font-size:9.5px;color:var(--tm-muted)}
.taskmd-left-search{padding:0 8px 4px;flex:none}
.taskmd-search-row{display:flex;align-items:center;gap:4px;min-width:0}
.taskmd-search-box{display:flex;align-items:center;gap:4px;border:1px solid var(--tm-border);border-radius:7px;background:color-mix(in srgb,var(--tm-text) 4%,transparent);padding:0 6px;flex:1;min-width:0;transition:border-color 140ms ease-out,box-shadow 140ms ease-out}
.taskmd-search-box:focus-within{border-color:var(--tm-accent);box-shadow:0 0 0 3px var(--tm-accent-soft)}
.taskmd-search-icon{color:var(--tm-muted);font-size:13px;flex:none;line-height:1}
.taskmd-search-box input{border:0!important;background:transparent!important;min-height:26px!important;padding:2px 0!important;flex:1;min-width:0;outline:none!important;box-shadow:none!important;font-size:11.5px!important}
.taskmd-search-clear{width:20px;min-width:20px;height:20px;min-height:20px!important;padding:0!important;border:0!important;background:transparent!important;color:var(--tm-muted);font-size:14px;display:grid;place-items:center}
.taskmd-search-clear:hover{color:var(--tm-text)!important;background:var(--tm-hover)!important}
.taskmd-left-create{margin:0 8px 5px;padding:5px 6px;border:1px dashed var(--tm-border);border-radius:7px;display:flex;flex-direction:column;gap:3px;flex:none;background:color-mix(in srgb,var(--tm-text) 3%,transparent)}
.taskmd-left-create input,.taskmd-left-create select{min-height:26px!important;padding:2px 7px!important;font-size:11.5px!important}
.taskmd-left-create-actions{display:flex;gap:4px;margin-top:1px}
.taskmd-left-create-actions button{min-height:24px!important;padding:1px 8px!important;font-size:11px!important}
.taskmd-left-scroll{flex:1;min-height:0;overflow:auto;padding:0 4px 6px;scrollbar-gutter:stable;overscroll-behavior:contain}
.taskmd-left-footer{flex:none;border-top:1px solid var(--tm-border);padding:3px 8px 4px;background:transparent}
.taskmd-left-footer-row{display:flex;align-items:center;gap:6px;min-width:0;margin-bottom:1px}
.taskmd-left-footer-row .taskmd-archive-toggle{margin:0!important;flex:none;font-size:10px!important}
.taskmd-left-footer-row .taskmd-home{flex:1;min-width:0;margin:0;font-size:9.5px;line-height:1.3}
.taskmd-left-footer .taskmd-settings{border:0;padding:0;margin:0}
.taskmd-left-footer .taskmd-settings>summary{font-size:10px;min-height:22px;color:var(--tm-muted)}
.taskmd-left-footer .taskmd-settings form{margin-top:2px}
.taskmd-left-footer .taskmd-diagnostics>summary{font-size:10px;min-height:22px}
.taskmd-left-footer .taskmd-diagnostics ul{font-size:10px;padding-inline-start:16px;margin:4px 0}

/* Task tree: one compact line per Task; Sessions stay behind a badge. */
.taskmd-tree{list-style:none;margin:0;padding:0}
.taskmd-nav-tree>li{padding-inline-start:calc(var(--task-depth,0) * 10px)}
.taskmd-nav-row{position:relative;display:flex;align-items:center;gap:3px;min-height:32px;border-radius:6px;padding:1px 2px;transition:background-color 120ms ease-out}
.taskmd-nav-row:hover{background:var(--tm-hover)}
.taskmd-nav-hit{position:absolute!important;inset:0;z-index:0!important;border:0!important;background:transparent!important;padding:0!important;border-radius:6px;cursor:pointer}
.taskmd-nav-hit:focus-visible{outline:2px solid var(--tm-accent);outline-offset:-2px}
.taskmd-nav-row>:not(.taskmd-nav-hit){position:relative;z-index:1;pointer-events:none}
.taskmd-nav-fold,.taskmd-session-badge{pointer-events:auto!important}
.taskmd-nav-row.is-selected{background:var(--tm-accent-soft);box-shadow:inset 2px 0 0 var(--tm-accent)}
.taskmd-nav-row.is-busy{opacity:.65}
.taskmd-nav-fold{width:18px;min-width:18px;height:26px;min-height:26px!important;padding:0!important;border:0!important;background:transparent!important;color:var(--tm-muted);font-size:9px;display:grid;place-items:center;flex:none}
.taskmd-nav-fold:hover{color:var(--tm-text)!important;background:var(--tm-hover)!important}
.taskmd-nav-label{flex:1;min-width:0;display:flex;align-items:center;gap:5px;border:0!important;background:transparent!important;padding:2px 1px!important;text-align:start;min-height:28px!important;overflow:hidden}
.taskmd-nav-title{display:block;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;font-weight:450;line-height:1.35}
.taskmd-nav-row.is-archived .taskmd-nav-title{color:var(--tm-faint)}
.taskmd-nav-row.is-selected .taskmd-nav-title{color:var(--tm-accent);font-weight:600}
.taskmd-session-badge{flex:none;border:1px solid transparent!important;border-radius:999px;padding:0 5px!important;min-height:18px!important;height:18px;font-size:9.5px!important;line-height:1;font-variant-numeric:tabular-nums;color:var(--tm-muted);background:var(--tm-hover)!important}
.taskmd-session-badge:hover{border-color:var(--tm-border-strong)!important}
.taskmd-session-badge.is-attention{color:var(--tm-warn);background:color-mix(in srgb,var(--tm-warn) 12%,transparent)!important}
.taskmd-session-badge.is-running{color:var(--tm-run);background:color-mix(in srgb,var(--tm-run) 12%,transparent)!important}
.taskmd-session-badge.is-fresh{color:var(--tm-ok);background:color-mix(in srgb,var(--tm-ok) 12%,transparent)!important}
.taskmd-empty-inline{padding:16px 8px;text-align:center;font-size:12px;color:var(--tm-muted)}
.taskmd-session-dot{display:inline-block;flex:none;width:7px;height:7px;border-radius:50%;background:var(--tm-muted)}
.taskmd-session-dot.is-attention{background:var(--tm-warn)}
.taskmd-session-dot.is-running{background:var(--tm-run);animation:taskmd-pulse 1.2s ease-in-out infinite}
.taskmd-session-dot.is-fresh{background:var(--tm-ok)}
.taskmd-session-dot.is-archived,.taskmd-session-dot.is-missing{opacity:.4}
.taskmd-session-dot.is-idle{background:color-mix(in srgb,var(--tm-muted) 75%,transparent)}

/* Floating Session list: portalled to body, so it redeclares the theme tokens it needs. */
.taskmd-session-popover{--tm-text:var(--dsw-alias-label-primary,CanvasText);--tm-muted:var(--dsw-alias-label-secondary,color-mix(in srgb,CanvasText 62%,transparent));--tm-border:var(--dsw-alias-border-l1,color-mix(in srgb,CanvasText 15%,transparent));--tm-border-strong:var(--dsw-alias-border-l2,color-mix(in srgb,CanvasText 28%,transparent));--tm-accent:var(--dsw-alias-brand-primary,#557ee8);--tm-ok:var(--dsw-alias-state-success-primary,#2e9e5b);--tm-warn:var(--dsw-alias-state-warn-primary,#d98a00);--tm-run:#2f7de1;--tm-surface:var(--dsw-alias-bg-layer-1,Canvas);--tm-hover:color-mix(in srgb,CanvasText 6%,transparent);position:fixed;z-index:90;inset:auto;margin:0;overflow:auto;background:var(--tm-surface);color:var(--tm-text);border:1px solid var(--tm-border-strong);border-radius:9px;box-shadow:0 10px 32px rgb(0 0 0/.22);padding:4px;font:12px/1.45 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;box-sizing:border-box}
.taskmd-session-popover *{box-sizing:border-box}
.taskmd-session-popover button{font:inherit;color:inherit;cursor:pointer}
.taskmd-session-popover-item{display:flex;align-items:center;gap:6px;width:100%;min-width:0;border:0;border-radius:6px;padding:4px 4px;margin:1px 0;background:transparent;text-align:start;min-height:26px}
.taskmd-session-popover-item:hover{background:var(--tm-hover)}
.taskmd-session-popover-item:disabled{opacity:.5;cursor:default}
.taskmd-session-popover-name{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px}
.taskmd-session-popover-meta{flex:none;font-size:10px;color:var(--tm-muted)}
.taskmd-session-popover-empty{margin:6px;font-size:11px;color:var(--tm-muted)}
.taskmd-session-popover-actions{border-top:1px solid var(--tm-border);margin-top:4px;padding-top:4px}

/* Main workspace. */
.taskmd-full{padding:18px 22px 32px;overflow:auto}
.taskmd-app:not(.taskmd-full):not(.taskmd-left-sidebar):not(.taskmd-left-rail-wrap){padding:16px;overflow:auto}
.taskmd-header{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px;min-width:0}
.taskmd-heading{display:flex;align-items:center;gap:7px;flex:none}
.taskmd-heading h2{margin:0;font-size:20px;line-height:1.25}
.taskmd-header>.taskmd-home{margin-inline-start:auto;max-width:46%;font-size:11px}
.taskmd-columns{display:grid;grid-template-columns:minmax(230px,300px) minmax(0,1fr);gap:26px;align-items:start;min-width:0}
.taskmd-list-pane{min-width:0;position:sticky;top:0;max-height:calc(100dvh - 120px);overflow:auto;padding-inline-end:18px;border-inline-end:1px solid var(--tm-border);scrollbar-gutter:stable;overscroll-behavior:contain}
.taskmd-detail-pane{min-width:0}
.taskmd-back{display:none}
.taskmd-empty{padding:56px 16px;text-align:center;color:var(--tm-muted)}
.taskmd-detail{max-width:900px;margin:0 auto;min-width:0}
.taskmd-detail-head{display:flex;align-items:flex-start;gap:12px;flex-wrap:wrap;margin-bottom:12px}
.taskmd-detail-title{margin:0;font-size:22px;line-height:1.25;letter-spacing:-.015em;overflow-wrap:anywhere;flex:1 1 260px}
.taskmd-detail-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-inline-start:auto}
.taskmd-detail-actions label{margin:0;white-space:nowrap}
.taskmd-detail-actions select{width:auto;min-width:104px}
.taskmd-toolbar{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:8px 0}
.taskmd-toolbar label{margin:0}
.taskmd-toolbar [aria-pressed=true]{background:var(--tm-accent-soft);border-color:var(--tm-accent);color:var(--tm-accent)}
.taskmd-body{margin:16px 0 4px}
.taskmd-body>.taskmd-toolbar{margin:0 0 10px}
.taskmd-body textarea{width:100%;min-height:360px;font:13px/1.7 ui-monospace,SFMono-Regular,Menlo,monospace;tab-size:2;resize:vertical}
/* Right detail scrolls as one document. Neither Markdown nor the editor forces
   the Session sections below it away from short task bodies. */
.taskmd-detail-panel{display:block;overflow:auto}
.taskmd-detail-panel .taskmd-detail{display:block;min-height:0;max-width:none;margin:0}
.taskmd-detail-panel .taskmd-body{display:block;min-height:0;margin:0}
.taskmd-detail-panel .taskmd-body textarea{min-height:240px;resize:vertical}
.taskmd-detail-panel .taskmd-body>.taskmd-md{min-height:0;overflow:visible;margin:0}
.taskmd-conflict{border:1px solid var(--tm-warn);background:color-mix(in srgb,var(--tm-warn) 7%,transparent);border-radius:8px;padding:10px 12px;margin:10px 0}
.taskmd-conflict pre{white-space:pre-wrap;max-height:260px;overflow:auto;font-size:12px;padding:8px;background:var(--tm-hover);border-radius:6px}

/* Outline filter and form controls in the main pane. */
.taskmd-outline .taskmd-filters{display:flex;align-items:center;gap:7px;margin-bottom:8px}
.taskmd-outline .taskmd-filters input{flex:1;min-width:0;padding:4px 8px;font-size:12px}
.taskmd-outline .taskmd-create{border:1px dashed var(--tm-border);border-radius:8px;padding:0 8px;margin:0 0 8px;background:color-mix(in srgb,var(--tm-surface) 40%,transparent)}
.taskmd-outline .taskmd-create>summary{min-height:30px;font-size:12px}
.taskmd-outline .taskmd-create form{display:flex;flex-direction:column;gap:2px;padding-bottom:8px}
.taskmd-outline-tree{margin-top:2px}
.taskmd-outline-tree>li{padding-inline-start:calc(var(--task-depth,0) * 14px)}
.taskmd-outline-row{display:flex;align-items:center;gap:4px;min-height:38px;border-radius:8px;padding:2px 3px}
.taskmd-outline-row:hover{background:var(--tm-hover)}
.taskmd-outline-row.is-selected{background:var(--tm-accent-soft)}
.taskmd-fold{width:24px;min-width:24px;height:28px;min-height:28px!important;padding:0!important;border:0!important;background:transparent!important;color:var(--tm-muted);font-size:10px;display:grid;place-items:center;flex:none}
.taskmd-fold:hover{background:var(--tm-hover)!important;color:var(--tm-text)!important}
.taskmd-outline-label{flex:1;min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:1px;border:0!important;background:transparent!important;text-align:start;padding:4px 6px!important;min-height:32px!important}
.taskmd-outline-label:hover{background:transparent!important}
.taskmd-outline-label strong{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px;font-weight:500}
.taskmd-outline-row.is-archived .taskmd-outline-label strong{color:var(--tm-faint)}
.taskmd-outline-row.is-archived .taskmd-outline-label small{color:var(--tm-faint)}
.taskmd-outline-row.is-selected .taskmd-outline-label strong{color:var(--tm-accent);font-weight:600}
.taskmd-outline-label small{font-size:10.5px;color:var(--tm-muted)}

/* Cards and forms in the detail pane. */
.taskmd-settings,.taskmd-sessions,.taskmd-properties{border:1px solid var(--tm-border);border-radius:10px;padding:12px 14px;margin:12px 0;background:color-mix(in srgb,var(--tm-surface) 55%,transparent)}
.taskmd-settings>summary,.taskmd-properties>summary{font-weight:600;font-size:12px;color:var(--tm-text);min-height:28px}
.taskmd-settings form,.taskmd-properties form{display:flex;flex-direction:column;gap:2px;margin-top:4px}
.taskmd-settings form button,.taskmd-properties form button{align-self:flex-start;margin-top:8px}
.taskmd-sessions ul{list-style:none;margin:6px 0 0;padding:0}
.taskmd-sessions li{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:7px 0;border-top:1px solid var(--tm-border);font-size:12px}
.taskmd-sessions li:first-child{border-top:0}
.taskmd-sessions li>button:first-child{border:0!important;background:transparent!important;padding:3px 5px!important;text-align:start;min-width:0;flex:1 1 180px}
.taskmd-sessions li>button:first-child:hover{background:var(--tm-hover)!important}
.taskmd-sessions details{flex:1 1 100%;border:0;padding:2px 0}
.taskmd-sessions h3{margin:0 0 4px}
.taskmd-path{font:11.5px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace;color:var(--tm-muted);overflow-wrap:anywhere}

/* Markdown and attachments. */
.taskmd-md{font-size:14px;line-height:1.75;overflow-wrap:anywhere;min-height:120px;margin:12px 0;max-width:78ch}
.taskmd-md h1{font-size:24px;line-height:1.25;margin:0 0 10px}
.taskmd-md h2{font-size:19px;line-height:1.3;margin:22px 0 8px}
.taskmd-md h3{font-size:16px;line-height:1.35;margin:18px 0 6px}
.taskmd-md p{margin:0 0 10px}
.taskmd-md ul,.taskmd-md ol{margin:0 0 10px;padding-inline-start:22px}
.taskmd-md code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;background:var(--tm-hover);padding:1px 4px;border-radius:4px;font-size:.92em}
.taskmd-md pre{overflow:auto;max-height:420px;padding:10px 12px;background:var(--tm-hover);border:1px solid var(--tm-border);border-radius:8px;white-space:pre-wrap;overflow-wrap:anywhere}
.taskmd-md pre code{padding:0;background:none}
.taskmd-md a{color:var(--tm-accent);text-decoration-thickness:1px;text-underline-offset:2px}
.taskmd-md blockquote{margin:0 0 10px;padding-inline-start:12px;border-inline-start:3px solid var(--tm-border-strong);color:var(--tm-muted)}
.taskmd-attachment{display:block;max-width:100%;margin:10px 0}
.taskmd-attachment-text{display:block;white-space:pre-wrap;overflow:auto;max-height:400px;padding:10px 12px!important;border:1px solid var(--tm-border);border-radius:8px;font:12px/1.6 ui-monospace,monospace;background:var(--tm-hover)}
.taskmd-app img{max-width:100%;height:auto;border-radius:6px}

@keyframes taskmd-pulse{50%{opacity:.35}}
@media (prefers-reduced-motion:reduce){
  .taskmd-app :where(*){transition-duration:.01ms!important;animation-duration:.01ms!important;animation-iteration-count:1!important;scroll-behavior:auto!important}
}
@media (max-width:800px){.taskmd-full{padding:12px 14px 24px}}
@media (pointer:coarse){
  .taskmd-app :where(button,select,summary){min-height:40px}
  .taskmd-nav-fold,.taskmd-icon-button,.taskmd-search-clear{min-height:32px!important}
}
@container taskmd (max-width:680px){
  .taskmd-columns{display:block}
  .taskmd-list-pane{position:static;max-height:none;border-inline-end:0;padding-inline-end:0}
  .taskmd-detail-pane{display:none}
  .taskmd-show-detail .taskmd-list-pane{display:none}
  .taskmd-show-detail .taskmd-detail-pane{display:block}
  .taskmd-back{display:inline-block;margin-bottom:14px}
  .taskmd-header>.taskmd-home{max-width:100%;width:100%;margin-inline-start:0}
}
@container taskmd (max-width:360px){
  .taskmd-agent-chip{display:none}
  .taskmd-left-header{padding-inline:8px}
  .taskmd-left-search,.taskmd-left-sidebar .taskmd-agent-summary{padding-inline:8px}
}

/* Right sidebar: restrained surfaces, high-contrast actions, and a single scrolling task. */
.taskmd-app .taskmd-eyebrow{
  display:block;font-size:10px;line-height:1.5;letter-spacing:.09em;font-weight:700;
  color:var(--tm-muted);margin-bottom:4px;
}
.taskmd-app .taskmd-detail-head{
  display:flex;align-items:flex-start;justify-content:space-between;gap:8px;
  padding:0 0 9px;margin-bottom:0;border-bottom:1px solid var(--tm-border);
}
.taskmd-app .taskmd-detail-heading{flex:1 1 180px;min-width:0}
.taskmd-app .taskmd-detail-title{
  margin:0;font-size:clamp(17px,2.3cqi,22px);font-weight:690;line-height:1.36;
  letter-spacing:-.025em;overflow-wrap:anywhere;
}
.taskmd-app .taskmd-detail-actions{display:flex;align-items:center;justify-content:flex-start;gap:6px;flex:0 1 auto;min-width:0;margin:0;position:relative}
.taskmd-app .taskmd-detail-actions select{
  width:auto;min-width:72px;max-width:112px;min-height:31px;
  padding:5px 24px 5px 8px;background:transparent;border-color:var(--tm-border);
  font-size:11px;
}
.taskmd-app .taskmd-save-button{
  background:var(--tm-accent)!important;color:#fff!important;border-color:transparent!important;
  font-weight:600;box-shadow:0 2px 7px color-mix(in srgb,var(--tm-accent) 17%,transparent);
}
.taskmd-app .taskmd-save-button:hover:not(:disabled){
  background:color-mix(in srgb,var(--tm-accent) 88%,black)!important;
}
.taskmd-app .taskmd-delete-confirm{
  position:absolute;right:0;top:calc(100% + 7px);z-index:3;
  width:min(310px,90cqi);padding:12px;display:flex;align-items:center;gap:7px;flex-wrap:wrap;
  background:var(--tm-surface);border:1px solid var(--tm-border-strong);
  border-radius:11px;box-shadow:0 12px 30px rgb(0 0 0/.15);
  font-size:12px;
}
.taskmd-app .taskmd-delete-confirm span{flex:1 1 100%;font-weight:600}
.taskmd-app .taskmd-delete-confirm .taskmd-danger{color:var(--tm-err);border-color:var(--tm-err)}
.taskmd-app .taskmd-editor-toolbar{
  display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin:0 0 8px;padding:0;
}
.taskmd-app .taskmd-editor-tabs{display:flex;align-items:center;gap:2px;padding:3px;border-radius:9px;background:var(--tm-hover);margin-inline-end:auto}
.taskmd-app .taskmd-editor-tabs button{
  background:transparent;border:0;min-height:27px;padding:4px 10px;
  font-size:11.5px;border-radius:7px;color:var(--tm-muted);
}
.taskmd-app .taskmd-editor-tabs button[aria-pressed=true]{
  background:var(--tm-surface);color:var(--tm-text);box-shadow:0 1px 4px rgb(0 0 0/.10);font-weight:650;
}
.taskmd-app .taskmd-save-indicator{display:inline-flex;align-items:center;gap:6px;font-size:10.5px;color:var(--tm-muted);white-space:nowrap}
.taskmd-app .taskmd-save-dot{width:6px;height:6px;border-radius:50%;background:var(--tm-ok)}
.taskmd-app .taskmd-save-indicator.is-dirty .taskmd-save-dot{background:var(--tm-warn)}
.taskmd-app .taskmd-save-button{padding:4px 10px;min-height:28px;font-size:11px}
.taskmd-app .taskmd-body{margin:0;padding:9px 0 2px}
.taskmd-app .taskmd-md{
  max-width:none;font-size:13px;line-height:1.8;
  color:var(--tm-text);margin:3px 0 10px;min-height:90px;
}
.taskmd-app .taskmd-md h1{font-size:19px}
.taskmd-app .taskmd-md h2{font-size:16px;margin:15px 0 6px}
.taskmd-app .taskmd-md h3{font-size:14px;margin:12px 0 5px}
.taskmd-app .taskmd-body textarea{
  background:var(--tm-surface-2);border:1px solid var(--tm-border);border-radius:10px;
  padding:12px 13px;font-size:12px;line-height:1.7;
}
.taskmd-app .taskmd-body textarea:focus-visible{border-color:var(--tm-accent);box-shadow:0 0 0 3px var(--tm-accent-soft)}
.taskmd-app .taskmd-sessions,.taskmd-app .taskmd-properties{
  margin:6px 0 0;padding:9px 11px;border:1px solid var(--tm-border);border-radius:9px;
  background:color-mix(in srgb,var(--tm-surface) 66%,transparent);
}
.taskmd-app .taskmd-section-heading{display:flex;align-items:center;gap:7px;margin-bottom:6px}
.taskmd-app .taskmd-section-heading h3{margin:0;font-size:12px;font-weight:650}
.taskmd-app .taskmd-sessions .taskmd-session-list{display:flex;flex-direction:column;gap:3px;margin:0;padding:0}
.taskmd-app .taskmd-sessions .taskmd-session-row{
  display:flex;flex-wrap:nowrap;align-items:center;min-height:30px;gap:6px;
  border:1px solid transparent;border-radius:7px;background:var(--tm-hover);padding:2px 5px 2px 8px;
}
.taskmd-app .taskmd-session-row .taskmd-session-link{
  flex:1 1 auto;min-width:0;text-align:start;overflow:hidden;text-overflow:ellipsis;
  white-space:nowrap;border:0;background:transparent!important;font-size:11.5px;padding:2px 0;
}
.taskmd-app .taskmd-session-row .taskmd-session-state{flex:none;font-size:10px}
.taskmd-app .taskmd-sessions .taskmd-session-more{position:relative;flex:none;width:26px;padding:0;border:0}
.taskmd-app .taskmd-session-more>summary{
  display:grid;place-items:center;width:26px;height:26px;min-height:26px;
  border-radius:7px;font-size:17px;letter-spacing:1px;color:var(--tm-muted);
}
.taskmd-app .taskmd-session-more>summary::before{display:none}
.taskmd-app .taskmd-session-more>summary:hover{background:var(--tm-hover)}
.taskmd-app .taskmd-session-more>button{
  position:absolute;right:0;top:calc(100% + 5px);z-index:4;min-width:96px;
  background:var(--tm-surface);border:1px solid var(--tm-border-strong);box-shadow:0 8px 24px rgb(0 0 0/.13);
}
.taskmd-app .taskmd-sessions-empty{margin:6px 0 8px;font-size:11.5px}
.taskmd-app .taskmd-sessions .taskmd-session-connect{margin-top:6px;padding:4px 0 0;border-top:1px solid var(--tm-border)}
.taskmd-app .taskmd-sessions .taskmd-session-connect>summary{font-size:11px;color:var(--tm-accent)}
.taskmd-app .taskmd-sessions .taskmd-session-connect form{padding:6px 0;display:flex;flex-direction:column;gap:5px}
.taskmd-app .taskmd-session-connect label{margin-bottom:0}
.taskmd-app .taskmd-properties>summary{font-size:11.5px;color:var(--tm-muted)}
.taskmd-app .taskmd-detail>details:last-child{margin:7px 0;padding:3px 2px}
/* Compact right-sidebar sections: inline groups instead of nested cards.
.taskmd-app:is(.taskmd-detail-panel,.taskmd-session-sidebar) .taskmd-md{
  min-height:0;line-height:1.7;margin:2px 0 5px;
}
.taskmd-app:is(.taskmd-detail-panel,.taskmd-session-sidebar) .taskmd-md>:last-child{margin-bottom:0}
.taskmd-app:is(.taskmd-detail-panel,.taskmd-session-sidebar) :is(.taskmd-sessions,.taskmd-properties){
  margin:6px 0 0;padding:7px 0 0;border:0;border-top:1px solid var(--tm-border);
  border-radius:0;background:transparent;
}
.taskmd-app:is(.taskmd-detail-panel,.taskmd-session-sidebar) .taskmd-section-heading{margin-bottom:3px}
.taskmd-app:is(.taskmd-detail-panel,.taskmd-session-sidebar) .taskmd-sessions .taskmd-session-row{
  min-height:28px;padding:1px 4px;gap:6px;border:0;border-radius:6px;background:transparent;
}
.taskmd-app:is(.taskmd-detail-panel,.taskmd-session-sidebar) .taskmd-session-row:hover{background:var(--tm-hover)}
.taskmd-app:is(.taskmd-detail-panel,.taskmd-session-sidebar) .taskmd-sessions .taskmd-session-connect{
  margin-top:4px;padding:3px 0 0;
}
.taskmd-app:is(.taskmd-detail-panel,.taskmd-session-sidebar) .taskmd-session-connect>summary{min-height:24px}
.taskmd-app:is(.taskmd-detail-panel,.taskmd-session-sidebar) .taskmd-sessions-empty{margin:2px 0 4px}
.taskmd-app:is(.taskmd-detail-panel,.taskmd-session-sidebar) .taskmd-properties>summary{min-height:26px}
.taskmd-app:is(.taskmd-detail-panel,.taskmd-session-sidebar) .taskmd-properties form{margin-top:5px;gap:3px}
.taskmd-app:is(.taskmd-detail-panel,.taskmd-session-sidebar) .taskmd-properties form label{margin:4px 0 0}
.taskmd-app:is(.taskmd-detail-panel,.taskmd-session-sidebar) .taskmd-properties .taskmd-toolbar{margin:5px 0}
.taskmd-app:is(.taskmd-detail-panel,.taskmd-session-sidebar) .taskmd-detail>details:last-child{
  margin:4px 0;padding:4px 0;
}
.taskmd-app .taskmd-detail>details:last-child>summary{font-size:10.5px}
.taskmd-app.taskmd-detail-panel{padding:10px 12px 14px;min-width:0;scrollbar-gutter:stable}
.taskmd-detail-panel .taskmd-detail{max-width:none}
.taskmd-detail-panel .taskmd-detail-head{
  flex:0 0 auto;flex-direction:column;align-items:stretch;justify-content:flex-start;align-content:flex-start;flex-wrap:nowrap;
  position:sticky;top:-10px;z-index:2;background:var(--tm-surface);padding-top:7px;
}
.taskmd-detail-panel .taskmd-detail-heading,.taskmd-session-sidebar .taskmd-detail-heading{flex:0 0 auto}
.taskmd-detail-panel .taskmd-body{margin:0}
.taskmd-detail-panel .taskmd-body>.taskmd-md{max-width:none}
.taskmd-app.taskmd-session-sidebar{
  display:flex;flex-direction:column;gap:0;min-height:0;height:100%;overflow:hidden;
  padding:0!important;background:var(--tm-surface);
}
.taskmd-session-sidebar .taskmd-session-sidebar-head{
  display:flex;align-items:center;justify-content:space-between;gap:10px;
  padding:19px 16px 14px;border-bottom:1px solid var(--tm-border);flex:none;
}
.taskmd-session-sidebar .taskmd-session-sidebar-head h2{
  display:flex;align-items:center;gap:7px;margin:0;font-size:16px;font-weight:700;letter-spacing:-.02em;
}
.taskmd-session-sidebar .taskmd-open-task{
  background:var(--tm-hover);border:0;padding:5px 9px;font-size:10.5px;white-space:nowrap;
}
.taskmd-session-sidebar .taskmd-panel-error{margin:10px 14px}
.taskmd-session-sidebar .taskmd-session-switcher{display:flex;flex-wrap:wrap;gap:6px;padding:10px 14px;border-bottom:1px solid var(--tm-border);flex:none}
.taskmd-session-sidebar .taskmd-session-switch{
  display:inline-flex;align-items:center;gap:6px;max-width:100%;padding:5px 9px;
  font-size:11px;border:1px solid var(--tm-border);border-radius:999px;background:transparent;
}
.taskmd-session-sidebar .taskmd-session-switch span:last-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.taskmd-session-sidebar .taskmd-session-switch.is-selected{background:var(--tm-accent-soft);color:var(--tm-accent);border-color:transparent}
.taskmd-session-sidebar .taskmd-session-task-content{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;scrollbar-gutter:stable;padding:10px 12px 14px}
.taskmd-session-sidebar .taskmd-session-task-content .taskmd-detail{margin:0;max-width:none}
.taskmd-session-sidebar .taskmd-detail-head{position:relative;flex-direction:column;align-items:stretch;justify-content:flex-start;align-content:flex-start;flex-wrap:nowrap}
.taskmd-session-sidebar .taskmd-detail-actions{flex-wrap:wrap}
.taskmd-session-sidebar .taskmd-body{min-height:0}
.taskmd-session-sidebar .taskmd-body textarea{min-height:240px}
.taskmd-session-sidebar .taskmd-panel-empty{
  flex:1;min-height:120px;padding:30px 20px;display:flex;flex-direction:column;
  align-items:center;justify-content:center;text-align:center;gap:6px;
}
.taskmd-session-sidebar .taskmd-empty-mark{display:grid;place-items:center;width:46px;height:46px;border-radius:14px;background:var(--tm-accent-soft);color:var(--tm-accent);font-size:28px}
.taskmd-session-sidebar .taskmd-panel-empty strong{font-size:13px}
.taskmd-session-sidebar .taskmd-panel-empty p{max-width:240px;color:var(--tm-muted);font-size:11.5px;margin:0}
.taskmd-session-sidebar .taskmd-bind-panel{
  flex:none;margin:0;padding:6px 12px 9px;border-top:1px solid var(--tm-border);
  background:var(--tm-surface-2);max-height:48%;overflow-y:auto;
}
.taskmd-session-sidebar .taskmd-bind-panel.is-unbound{border-top:0;border-bottom:1px solid var(--tm-border)}
.taskmd-session-sidebar .taskmd-panel-empty{order:1}
.taskmd-session-sidebar .taskmd-bind-panel>summary{font-weight:600;font-size:11.5px;color:var(--tm-text)}
.taskmd-session-sidebar .taskmd-bind-form{padding-top:8px;display:flex;flex-direction:column;gap:7px}
.taskmd-session-sidebar .taskmd-bind-form label{margin:0}
.taskmd-session-sidebar .taskmd-bind-form button{background:var(--tm-accent-soft);border-color:transparent;color:var(--tm-accent);font-weight:600}
@container taskmd (max-width:400px){
  .taskmd-app .taskmd-detail-head{flex-direction:column;gap:10px}
  .taskmd-app .taskmd-detail-actions{width:100%;justify-content:space-between}
  .taskmd-app .taskmd-detail-actions select{margin-left:auto}
  .taskmd-app .taskmd-session-state{display:none}
  .taskmd-session-sidebar .taskmd-session-sidebar-head{padding:15px 12px 12px}
  .taskmd-session-sidebar .taskmd-session-task-content{padding:12px}
  .taskmd-session-sidebar .taskmd-bind-panel{padding-inline:12px}
}
`;

  // src/ui/taskmd-app.tsx
  var import_jsx_runtime7 = __toESM(require_jsx_runtime(), 1);
  var bindingStatus = /* @__PURE__ */ __name((status) => status ? levelOf(status) : "idle", "bindingStatus");
  function TaskSessions({ record, port, sessions, sessionId }) {
    const agent = useSessions(sessions, port);
    const [existing, setExisting] = (0, import_react8.useState)("");
    const [error, setError] = (0, import_react8.useState)("");
    const [busy, setBusy] = (0, import_react8.useState)(false);
    const ids = (0, import_react8.useId)();
    const bindings = agent.bindings.filter((item) => item.taskId === record.task.id);
    const action = /* @__PURE__ */ __name(async (run) => {
      if (busy) return;
      setBusy(true);
      setError("");
      try {
        await run();
        agent.refresh();
      } catch (cause) {
        setError(failure(cause));
      } finally {
        setBusy(false);
      }
    }, "action");
    return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("section", { className: "taskmd-sessions", "aria-label": "\u5173\u8054\u7684 Session", children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "taskmd-section-heading", children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("h3", { children: "\u5173\u8054\u4F1A\u8BDD" }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "taskmd-count", children: bindings.length })
      ] }),
      bindings.length ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("ul", { className: "taskmd-session-list", children: bindings.map((binding) => {
        const status = agent.statuses.get(binding.sessionId);
        return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("li", { className: "taskmd-session-row", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: `taskmd-session-dot is-${bindingStatus(status)}`, "aria-hidden": "true" }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("button", { type: "button", className: "taskmd-session-link", title: "\u6253\u5F00\u4F1A\u8BDD", onClick: () => void action(() => sessions.open(binding.sessionId)), children: sessionLabel(sessions, binding.sessionId, status) }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: `taskmd-session-state taskmd-status-text is-${bindingStatus(status)}`, children: agentLabel(status) }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("details", { className: "taskmd-session-more", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("summary", { "aria-label": "\u4F1A\u8BDD\u5173\u8054\u64CD\u4F5C", title: "\u4F1A\u8BDD\u5173\u8054\u64CD\u4F5C", children: "\xB7\xB7\xB7" }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("button", { type: "button", disabled: busy, onClick: () => void action(() => sessions.unbind(record.task.id, binding.sessionId)), children: "\u89E3\u9664\u5173\u8054" })
          ] })
        ] }, binding.sessionId);
      }) }) : /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { className: "taskmd-muted taskmd-sessions-empty", children: "\u5C1A\u672A\u5173\u8054 Session\u3002" }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("details", { className: "taskmd-session-connect", children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("summary", { children: "\u5173\u8054\u5DF2\u6709 Session" }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("form", { onSubmit: (event) => {
          event.preventDefault();
          if (existing.trim()) void action(() => sessions.bind(record.task.id, existing.trim()));
        }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("label", { htmlFor: `${ids}-existing`, children: "Session ID" }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("input", { id: `${ids}-existing`, required: true, value: existing, onChange: (event) => setExisting(event.target.value) }),
          !!agent.statuses.size && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(import_jsx_runtime7.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("label", { htmlFor: `${ids}-known`, children: "\u9009\u62E9\u4F1A\u8BDD" }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("select", { id: `${ids}-known`, value: existing, onChange: (event) => setExisting(event.target.value), children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("option", { value: "", children: "\u9009\u62E9\u5DF2\u6709 Session" }),
              [...agent.statuses.values()].filter((item) => !item.missing && !item.archived).map((item) => /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("option", { value: item.sessionId, children: sessionLabel(sessions, item.sessionId, item) }, item.sessionId))
            ] })
          ] }),
          agent.bindings.some((item) => item.sessionId === existing.trim() && item.taskId !== record.task.id) && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { children: "\u6B64 Session \u5DF2\u5173\u8054\u5176\u4ED6\u4EFB\u52A1\uFF0C\u7EE7\u7EED\u4F1A\u6539\u7ED1\u5230\u5F53\u524D\u4EFB\u52A1\u3002" }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("button", { disabled: busy || !existing.trim(), children: "\u5173\u8054 Session" }),
          sessionId && !bindings.some((item) => item.sessionId === sessionId) && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("button", { type: "button", disabled: busy, onClick: () => void action(() => sessions.bind(record.task.id, sessionId)), children: "\u5173\u8054\u5F53\u524D Session" })
        ] })
      ] }),
      (error || agent.error) && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { role: "alert", className: "taskmd-error", children: error || agent.error })
    ] });
  }
  __name(TaskSessions, "TaskSessions");
  function TaskDetail({ record, state, port, sessions, sessionId, onChanged }) {
    const editor = useBodyDraft(record, port, onChanged);
    const [error, setError] = (0, import_react8.useState)("");
    const [busy, setBusy] = (0, import_react8.useState)(false);
    const [confirming, setConfirming] = (0, import_react8.useState)(false);
    const heading = (0, import_react8.useRef)(null);
    (0, import_react8.useEffect)(() => {
      heading.current?.focus();
    }, []);
    (0, import_react8.useEffect)(() => {
      setConfirming(false);
    }, [record.task.id]);
    const subtree = descendants(state.tasks.map((item) => item.task), record.task.id).size;
    const effectiveCode = (0, import_react8.useMemo)(() => resolveTaskCodes(state.tasks.map((item) => item.task)).get(record.task.id) ?? "", [state.tasks, record.task.id]);
    const run = /* @__PURE__ */ __name((action) => {
      if (busy) return;
      setBusy(true);
      setError("");
      void action().then(onChanged).catch((cause) => setError(failure(cause))).finally(() => setBusy(false));
    }, "run");
    return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("article", { className: "taskmd-detail", children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("header", { className: "taskmd-detail-head", children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "taskmd-detail-heading", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "taskmd-detail-eyebrow-row", children: [
            effectiveCode && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "taskmd-code-badge", title: `\u4EFB\u52A1\u4EE3\u53F7\uFF1A${effectiveCode}`, children: effectiveCode }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "taskmd-eyebrow", children: record.task.archived ? "ARCHIVED TASK" : "TASK DETAIL" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("h2", { className: "taskmd-detail-title", ref: heading, tabIndex: -1, children: record.task.title })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "taskmd-detail-actions", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("button", { type: "button", disabled: busy, onClick: () => run(() => port.updateTask(record.task.id, { archived: !record.task.archived }, record.version)), children: record.task.archived ? "\u6062\u590D\u4EFB\u52A1" : "\u5F52\u6863\u4EFB\u52A1" }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("button", { type: "button", className: "taskmd-danger", disabled: busy, onClick: () => setConfirming(true), children: [
            "\u5220\u9664",
            subtree > 1 ? `\uFF08\u542B ${subtree - 1} \u4E2A\u5B50\u4EFB\u52A1\uFF09` : ""
          ] }),
          confirming && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "taskmd-delete-confirm", role: "group", "aria-label": "\u786E\u8BA4\u5220\u9664\u4EFB\u52A1", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { children: [
              "\u786E\u8BA4\u5220\u9664\u4EFB\u52A1",
              subtree > 1 ? `\u53CA ${subtree - 1} \u4E2A\u5B50\u4EFB\u52A1` : "",
              "\uFF1F\u4F1A\u79FB\u5230\u4EFB\u52A1\u76EE\u5F55\u4E0B\u7684 deleted/\uFF0C\u53EF\u624B\u52A8\u6062\u590D\u3002"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("button", { type: "button", className: "taskmd-danger", disabled: busy, onClick: () => run(() => port.deleteTask(record.task.id, record.version)), children: "\u786E\u8BA4\u5220\u9664" }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("button", { type: "button", disabled: busy, onClick: () => setConfirming(false), children: "\u53D6\u6D88" })
          ] })
        ] })
      ] }),
      error && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { role: "alert", className: "taskmd-error", children: error }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(TaskEditor, { record, port, editor }),
      sessions && /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(TaskSessions, { record, port, sessions, sessionId }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(TaskProperties, { record, state, port, onChanged }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("details", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("summary", { children: "Markdown \u6587\u4EF6" }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { className: "taskmd-path", children: record.path }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("p", { className: "taskmd-muted", children: [
          "\u4EFB\u52A1 ID\uFF1A",
          record.task.id
        ] })
      ] })
    ] });
  }
  __name(TaskDetail, "TaskDetail");

  // src/agy/outline-pane.tsx
  var import_jsx_runtime8 = __toESM(require_jsx_runtime(), 1);
  function pickPreferredSessionId(taskId, bindingsByTask, statuses) {
    const bindings = bindingsByTask.get(taskId) ?? [];
    if (!bindings.length) return void 0;
    const live = bindings.filter((item) => !statuses.get(item.sessionId)?.archived);
    const candidates = live.length ? live : bindings;
    return [...candidates].sort((a, b) => {
      const timeA = statuses.get(a.sessionId)?.updatedAt ?? 0;
      const timeB = statuses.get(b.sessionId)?.updatedAt ?? 0;
      return timeB - timeA;
    })[0]?.sessionId;
  }
  __name(pickPreferredSessionId, "pickPreferredSessionId");
  function AgyOutlinePane({ port, sessions, sessionId, getPrefs, updatePrefs }) {
    const { state, error, refresh } = useTasks(port);
    const agent = useAgentView(sessions, port);
    const [selected, setSelected] = (0, import_react9.useState)();
    const [detailTaskId, setDetailTaskId] = (0, import_react9.useState)();
    const [hint, setHint] = (0, import_react9.useState)("");
    const [autoOpenSidePanel, setAutoOpenSidePanel] = (0, import_react9.useState)(false);
    const [prefsLoaded, setPrefsLoaded] = (0, import_react9.useState)(false);
    const [prefsSaving, setPrefsSaving] = (0, import_react9.useState)(false);
    (0, import_react9.useEffect)(() => {
      if (!getPrefs) return;
      let cancelled = false;
      void getPrefs().then((prefs) => {
        if (cancelled) return;
        setAutoOpenSidePanel(Boolean(prefs.autoOpenSidePanel));
        setPrefsLoaded(true);
      }).catch(() => {
      });
      return () => {
        cancelled = true;
      };
    }, [getPrefs]);
    const handleToggleAutoOpen = /* @__PURE__ */ __name((checked) => {
      if (!updatePrefs) return;
      setAutoOpenSidePanel(checked);
      setPrefsSaving(true);
      void updatePrefs({ autoOpenSidePanel: checked }).then((saved) => {
        setAutoOpenSidePanel(Boolean(saved.autoOpenSidePanel));
        setHint(saved.autoOpenSidePanel ? "\u5DF2\u5F00\u542F\uFF1A\u8FDB\u5165\u5BF9\u8BDD\u81EA\u52A8\u6253\u5F00 Taskmd \u4FA7\u8FB9\u680F\u3002" : "\u5DF2\u5173\u95ED\u81EA\u52A8\u6253\u5F00\u4FA7\u8FB9\u680F\u3002");
      }).catch((cause) => {
        setAutoOpenSidePanel(!checked);
        setHint(failure(cause));
      }).finally(() => setPrefsSaving(false));
    }, "handleToggleAutoOpen");
    const activeTaskId = (0, import_react9.useMemo)(() => {
      if (!sessionId) return void 0;
      for (const [taskId, list] of agent.bindingsByTask) {
        if (list.some((item) => item.sessionId === sessionId)) return taskId;
      }
      return void 0;
    }, [agent.bindingsByTask, sessionId]);
    const highlighted = selected ?? activeTaskId;
    const detailRecord = detailTaskId ? state?.tasks.find((item) => item.task.id === detailTaskId) : void 0;
    const activeTaskCount = state?.tasks.filter((item) => !item.task.archived).length;
    const highlightedRecord = highlighted ? state?.tasks.find((item) => item.task.id === highlighted) : void 0;
    (0, import_react9.useEffect)(() => {
      if (detailTaskId && state && !detailRecord) {
        setDetailTaskId(void 0);
      }
    }, [detailTaskId, detailRecord, state]);
    const handleOpenTaskDetail = /* @__PURE__ */ __name((taskId) => {
      setSelected(taskId);
      setDetailTaskId(taskId);
      setHint("");
    }, "handleOpenTaskDetail");
    const handleOpenSession = /* @__PURE__ */ __name((taskId, targetSessionId) => {
      setSelected(taskId);
      setHint("");
      void sessions.open(targetSessionId).catch((cause) => setHint(failure(cause)));
    }, "handleOpenSession");
    const handleSelect = /* @__PURE__ */ __name((taskId) => {
      setSelected(taskId);
      setHint("");
      const targetSessionId = pickPreferredSessionId(taskId, agent.bindingsByTask, agent.statuses);
      if (!targetSessionId) {
        setDetailTaskId(taskId);
        return;
      }
      void sessions.open(targetSessionId).catch((cause) => setHint(failure(cause)));
    }, "handleSelect");
    return /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "taskmd-app taskmd-full", children: [
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("style", { children: styles }),
      detailRecord && state ? /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "taskmd-detail-panel", children: [
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "taskmd-agy-back-bar", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { type: "button", onClick: () => setDetailTaskId(void 0), children: "\u2190 \u8FD4\u56DE\u4EFB\u52A1\u5927\u7EB2" }) }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
          TaskDetail,
          {
            record: detailRecord,
            state,
            port,
            sessions,
            sessionId,
            onChanged: refresh
          },
          detailRecord.task.id
        )
      ] }) : /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(import_jsx_runtime8.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("header", { className: "taskmd-header", children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "taskmd-heading", children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("h2", { children: "\u4EFB\u52A1" }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "taskmd-count", children: activeTaskCount ?? "\u2026" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(
            "div",
            {
              className: "taskmd-agent-summary",
              role: "group",
              "aria-label": `Agent \u72B6\u6001\uFF1A${agent.totals.attention} \u4E2A\u7B49\u4F60\u5904\u7406\uFF0C${agent.totals.running} \u4E2A\u8FD0\u884C\u4E2D\uFF0C${agent.totals.fresh} \u4E2A\u6709\u65B0\u7ED3\u679C`,
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "taskmd-agent-summary-label", children: "Agent" }),
                agent.totals.attention > 0 && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { className: "taskmd-agent-pill is-attention", title: "\u7B49\u5F85\u4F60\u5904\u7406\u7684 Session", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { "aria-hidden": "true", children: "\u26A0" }),
                  " ",
                  agent.totals.attention
                ] }),
                agent.totals.running > 0 && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { className: "taskmd-agent-pill is-running", title: "\u8FD0\u884C\u4E2D\u7684 Session", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { "aria-hidden": "true", children: "\u25CF" }),
                  " ",
                  agent.totals.running
                ] }),
                agent.totals.fresh > 0 && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { className: "taskmd-agent-pill is-fresh", title: "\u6709\u65B0\u7ED3\u679C\u7684 Session", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { "aria-hidden": "true", children: "\u2713" }),
                  " ",
                  agent.totals.fresh
                ] }),
                agent.totals.attention + agent.totals.running + agent.totals.fresh === 0 && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "taskmd-agent-idle", children: "\u7A7A\u95F2" })
              ]
            }
          ),
          highlightedRecord && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
            "button",
            {
              type: "button",
              className: "taskmd-agy-detail-btn",
              title: `\u6253\u5F00\u300C${highlightedRecord.task.title}\u300D\u6B63\u6587\u4E0E\u8BBE\u7F6E`,
              onClick: () => handleOpenTaskDetail(highlightedRecord.task.id),
              children: "\u6B63\u6587\u4E0E\u8BBE\u7F6E"
            }
          )
        ] }),
        error && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("p", { role: "alert", className: "taskmd-error", children: [
          error,
          " ",
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { onClick: () => void refresh(), children: "\u91CD\u8BD5" })
        ] }),
        hint && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("p", { className: "taskmd-muted", role: "status", children: hint }),
        !state ? error ? /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
          HomeConfiguration,
          {
            settings: { homeDirectory: "", homeWorkspaceId: null, tasksDirectory: "tasks" },
            port,
            sessions,
            onChanged: refresh,
            workspaceLabel: "\u5DE5\u4F5C\u533A",
            showInboxHint: false
          }
        ) : /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("p", { children: "\u6B63\u5728\u8BFB\u53D6\u4EFB\u52A1\u2026" }) : /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "taskmd-outline-only", children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
            TaskOutline,
            {
              state,
              port,
              selected: highlighted,
              onSelect: handleSelect,
              onChanged: refresh,
              agent,
              sessions,
              onOpenSession: handleOpenSession,
              onOpenTask: handleOpenTaskDetail,
              popoverPlacement: "below"
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
            HomeConfiguration,
            {
              settings: state.settings,
              port,
              sessions,
              onChanged: refresh,
              workspaceLabel: "\u5DE5\u4F5C\u533A",
              showInboxHint: false
            },
            `${state.settings.homeDirectory}:${state.settings.tasksDirectory}`
          ),
          prefsLoaded && updatePrefs && /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "taskmd-agy-prefs", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("label", { title: "\u9700\u5728\u53F3\u4FA7\u680F\u56FA\u5B9A\uFF08Pin\uFF09Taskmd Tab\uFF0C\u6216\u5F53\u524D\u5BF9\u8BDD\u5DF2\u5B58\u5728 Taskmd Tab", children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
              "input",
              {
                type: "checkbox",
                checked: autoOpenSidePanel,
                disabled: prefsSaving,
                onChange: (event) => handleToggleAutoOpen(event.target.checked)
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { children: "\u8FDB\u5165\u5BF9\u8BDD\u65F6\u81EA\u52A8\u6253\u5F00\u4FA7\u8FB9\u680F\u5E76\u5207\u5230 Taskmd" })
          ] }) }),
          !!state.diagnostics.length && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("details", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("summary", { children: [
              "\u6587\u4EF6\u63D0\u793A \xB7 ",
              state.diagnostics.length
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("ul", { children: state.diagnostics.map((item, index) => /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("li", { children: [
              item.path,
              "\uFF1A",
              item.message
            ] }, index)) })
          ] })
        ] })
      ] })
    ] });
  }
  __name(AgyOutlinePane, "AgyOutlinePane");

  // src/agy/client.tsx
  var import_jsx_runtime9 = __toESM(require_jsx_runtime(), 1);
  var agyThemeStyles = `
.taskmd-agy-shell {
  width: 100%;
  height: 100%;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.taskmd-agy-shell .taskmd-app,
body .taskmd-session-popover {
  --tm-text: var(--foreground, CanvasText);
  --tm-muted: var(--muted-foreground, color-mix(in srgb, CanvasText 62%, transparent));
  --tm-faint: var(--muted-foreground, color-mix(in srgb, CanvasText 46%, transparent));
  --tm-border: var(--border, color-mix(in srgb, CanvasText 15%, transparent));
  --tm-border-strong: var(--border, color-mix(in srgb, CanvasText 28%, transparent));
  --tm-accent: var(--primary, #557ee8);
  --tm-surface: var(--popover, var(--background, Canvas));
  --tm-surface-2: var(--card, var(--muted, color-mix(in srgb, Canvas 96%, CanvasText)));
  --tm-hover: color-mix(in srgb, var(--tm-text) 8%, transparent);
}
.taskmd-agy-shell .taskmd-app {
  padding: 12px;
  overflow: auto;
}
.taskmd-agy-back-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}
.taskmd-agy-detail-btn {
  margin-inline-start: auto;
  min-height: 24px !important;
  padding: 2px 8px !important;
  font-size: 11px !important;
}
.taskmd-agy-prefs {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid var(--tm-border);
  font-size: 12px;
  color: var(--tm-muted);
}
.taskmd-agy-prefs label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
}
`;
  function mount() {
    const rootElement = document.getElementById("root");
    if (!rootElement) return;
    rootElement.dataset.mounted = "true";
    const adapters = createAgyAdapters();
    const root = (0, import_client.createRoot)(rootElement);
    root.render(
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "taskmd-agy-shell", children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("style", { children: agyThemeStyles }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
          AgyOutlinePane,
          {
            port: adapters.port,
            sessions: adapters.sessions,
            sessionId: adapters.sessionId,
            getPrefs: adapters.getPrefs,
            updatePrefs: adapters.updatePrefs
          }
        )
      ] })
    );
    window.addEventListener("beforeunload", () => adapters.dispose(), { once: true });
  }
  __name(mount, "mount");
  mount();
})();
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

scheduler/cjs/scheduler.production.min.js:
  (**
   * @license React
   * scheduler.production.min.js
   *
   * Copyright (c) Facebook, Inc. and its affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

react-dom/cjs/react-dom.production.min.js:
  (**
   * @license React
   * react-dom.production.min.js
   *
   * Copyright (c) Facebook, Inc. and its affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

react/cjs/react-jsx-runtime.production.min.js:
  (**
   * @license React
   * react-jsx-runtime.production.min.js
   *
   * Copyright (c) Facebook, Inc. and its affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)
*/
//# sourceMappingURL=client.js.map
