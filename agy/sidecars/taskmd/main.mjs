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

// node_modules/.pnpm/react@19.3.1/node_modules/react/cjs/react.production.js
var require_react_production = __commonJS({
  "node_modules/.pnpm/react@19.3.1/node_modules/react/cjs/react.production.js"(exports) {
    "use strict";
    var REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element");
    var REACT_PORTAL_TYPE = Symbol.for("react.portal");
    var REACT_FRAGMENT_TYPE = Symbol.for("react.fragment");
    var REACT_STRICT_MODE_TYPE = Symbol.for("react.strict_mode");
    var REACT_PROFILER_TYPE = Symbol.for("react.profiler");
    var REACT_CONSUMER_TYPE = Symbol.for("react.consumer");
    var REACT_CONTEXT_TYPE = Symbol.for("react.context");
    var REACT_FORWARD_REF_TYPE = Symbol.for("react.forward_ref");
    var REACT_SUSPENSE_TYPE = Symbol.for("react.suspense");
    var REACT_MEMO_TYPE = Symbol.for("react.memo");
    var REACT_LAZY_TYPE = Symbol.for("react.lazy");
    var REACT_ACTIVITY_TYPE = Symbol.for("react.activity");
    var REACT_VIEW_TRANSITION_TYPE = Symbol.for("react.view_transition");
    var MAYBE_ITERATOR_SYMBOL = Symbol.iterator;
    function getIteratorFn(maybeIterable) {
      if (null === maybeIterable || "object" !== typeof maybeIterable) return null;
      maybeIterable = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable["@@iterator"];
      return "function" === typeof maybeIterable ? maybeIterable : null;
    }
    __name(getIteratorFn, "getIteratorFn");
    var ReactNoopUpdateQueue = {
      isMounted: /* @__PURE__ */ __name(function() {
        return false;
      }, "isMounted"),
      enqueueForceUpdate: /* @__PURE__ */ __name(function() {
      }, "enqueueForceUpdate"),
      enqueueReplaceState: /* @__PURE__ */ __name(function() {
      }, "enqueueReplaceState"),
      enqueueSetState: /* @__PURE__ */ __name(function() {
      }, "enqueueSetState")
    };
    var assign = Object.assign;
    var emptyObject = {};
    function Component(props, context, updater) {
      this.props = props;
      this.context = context;
      this.refs = emptyObject;
      this.updater = updater || ReactNoopUpdateQueue;
    }
    __name(Component, "Component");
    Component.prototype.isReactComponent = {};
    Component.prototype.setState = function(partialState, callback) {
      if ("object" !== typeof partialState && "function" !== typeof partialState && null != partialState)
        throw Error(
          "takes an object of state variables to update or a function which returns an object of state variables."
        );
      this.updater.enqueueSetState(this, partialState, callback, "setState");
    };
    Component.prototype.forceUpdate = function(callback) {
      this.updater.enqueueForceUpdate(this, callback, "forceUpdate");
    };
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
    var isArrayImpl = Array.isArray;
    function noop() {
    }
    __name(noop, "noop");
    var ReactSharedInternals = { H: null, A: null, T: null, S: null };
    var hasOwnProperty = Object.prototype.hasOwnProperty;
    function ReactElement(type, key, props) {
      var refProp = props.ref;
      return {
        $$typeof: REACT_ELEMENT_TYPE,
        type,
        key,
        ref: void 0 !== refProp ? refProp : null,
        props
      };
    }
    __name(ReactElement, "ReactElement");
    function cloneAndReplaceKey(oldElement, newKey) {
      return ReactElement(oldElement.type, newKey, oldElement.props);
    }
    __name(cloneAndReplaceKey, "cloneAndReplaceKey");
    function isValidElement(object3) {
      return "object" === typeof object3 && null !== object3 && object3.$$typeof === REACT_ELEMENT_TYPE;
    }
    __name(isValidElement, "isValidElement");
    function escape(key) {
      var escaperLookup = { "=": "=0", ":": "=2" };
      return "$" + key.replace(/[=:]/g, function(match) {
        return escaperLookup[match];
      });
    }
    __name(escape, "escape");
    var userProvidedKeyEscapeRegex = /\/+/g;
    function getElementKey(element, index) {
      return "object" === typeof element && null !== element && null != element.key ? escape("" + element.key) : index.toString(36);
    }
    __name(getElementKey, "getElementKey");
    function resolveThenable(thenable) {
      switch (thenable.status) {
        case "fulfilled":
          return thenable.value;
        case "rejected":
          throw thenable.reason;
        default:
          switch ("string" === typeof thenable.status ? thenable.then(noop, noop) : (thenable.status = "pending", thenable.then(
            function(fulfilledValue) {
              "pending" === thenable.status && (thenable.status = "fulfilled", thenable.value = fulfilledValue);
            },
            function(error) {
              "pending" === thenable.status && (thenable.status = "rejected", thenable.reason = error);
            }
          )), thenable.status) {
            case "fulfilled":
              return thenable.value;
            case "rejected":
              throw thenable.reason;
          }
      }
      throw thenable;
    }
    __name(resolveThenable, "resolveThenable");
    function mapIntoArray(children, array, escapedPrefix, nameSoFar, callback) {
      var type = typeof children;
      if ("undefined" === type || "boolean" === type) children = null;
      var invokeCallback = false;
      if (null === children) invokeCallback = true;
      else
        switch (type) {
          case "bigint":
          case "string":
          case "number":
            invokeCallback = true;
            break;
          case "object":
            switch (children.$$typeof) {
              case REACT_ELEMENT_TYPE:
              case REACT_PORTAL_TYPE:
                invokeCallback = true;
                break;
              case REACT_LAZY_TYPE:
                return invokeCallback = children._init, mapIntoArray(
                  invokeCallback(children._payload),
                  array,
                  escapedPrefix,
                  nameSoFar,
                  callback
                );
            }
        }
      if (invokeCallback)
        return callback = callback(children), invokeCallback = "" === nameSoFar ? "." + getElementKey(children, 0) : nameSoFar, isArrayImpl(callback) ? (escapedPrefix = "", null != invokeCallback && (escapedPrefix = invokeCallback.replace(userProvidedKeyEscapeRegex, "$&/") + "/"), mapIntoArray(callback, array, escapedPrefix, "", function(c) {
          return c;
        })) : null != callback && (isValidElement(callback) && (callback = cloneAndReplaceKey(
          callback,
          escapedPrefix + (null == callback.key || children && children.key === callback.key ? "" : ("" + callback.key).replace(
            userProvidedKeyEscapeRegex,
            "$&/"
          ) + "/") + invokeCallback
        )), array.push(callback)), 1;
      invokeCallback = 0;
      var nextNamePrefix = "" === nameSoFar ? "." : nameSoFar + ":";
      if (isArrayImpl(children))
        for (var i = 0; i < children.length; i++)
          nameSoFar = children[i], type = nextNamePrefix + getElementKey(nameSoFar, i), invokeCallback += mapIntoArray(
            nameSoFar,
            array,
            escapedPrefix,
            type,
            callback
          );
      else if (i = getIteratorFn(children), "function" === typeof i)
        for (children = i.call(children), i = 0; !(nameSoFar = children.next()).done; )
          nameSoFar = nameSoFar.value, type = nextNamePrefix + getElementKey(nameSoFar, i++), invokeCallback += mapIntoArray(
            nameSoFar,
            array,
            escapedPrefix,
            type,
            callback
          );
      else if ("object" === type) {
        if ("function" === typeof children.then)
          return mapIntoArray(
            resolveThenable(children),
            array,
            escapedPrefix,
            nameSoFar,
            callback
          );
        array = String(children);
        throw Error(
          "Objects are not valid as a React child (found: " + ("[object Object]" === array ? "object with keys {" + Object.keys(children).join(", ") + "}" : array) + "). If you meant to render a collection of children, use an array instead."
        );
      }
      return invokeCallback;
    }
    __name(mapIntoArray, "mapIntoArray");
    function mapChildren(children, func, context) {
      if (null == children) return children;
      var result = [], count = 0;
      mapIntoArray(children, result, "", "", function(child) {
        return func.call(context, child, count++);
      });
      return result;
    }
    __name(mapChildren, "mapChildren");
    function lazyInitializer(payload) {
      if (-1 === payload._status) {
        var ctor = payload._result, thenable = ctor();
        thenable.then(
          function(moduleObject) {
            if (0 === payload._status || -1 === payload._status)
              payload._status = 1, payload._result = moduleObject, void 0 === thenable.status && (thenable.status = "fulfilled", thenable.value = moduleObject);
          },
          function(error) {
            if (0 === payload._status || -1 === payload._status)
              payload._status = 2, payload._result = error, void 0 === thenable.status && (thenable.status = "rejected", thenable.reason = error);
          }
        );
        -1 === payload._status && (payload._status = 0, payload._result = thenable);
      }
      if (1 === payload._status) return payload._result.default;
      throw payload._result;
    }
    __name(lazyInitializer, "lazyInitializer");
    var reportGlobalError = "function" === typeof reportError ? reportError : function(error) {
      if ("object" === typeof window && "function" === typeof window.ErrorEvent) {
        var event = new window.ErrorEvent("error", {
          bubbles: true,
          cancelable: true,
          message: "object" === typeof error && null !== error && "string" === typeof error.message ? String(error.message) : String(error),
          error
        });
        if (!window.dispatchEvent(event)) return;
      } else if ("object" === typeof process && "function" === typeof process.emit) {
        process.emit("uncaughtException", error);
        return;
      }
      console.error(error);
    };
    function startTransition(scope) {
      var prevTransition = ReactSharedInternals.T, currentTransition = {};
      currentTransition.types = null !== prevTransition ? prevTransition.types : null;
      ReactSharedInternals.T = currentTransition;
      try {
        var returnValue = scope(), onStartTransitionFinish = ReactSharedInternals.S;
        null !== onStartTransitionFinish && onStartTransitionFinish(currentTransition, returnValue);
        "object" === typeof returnValue && null !== returnValue && "function" === typeof returnValue.then && returnValue.then(noop, reportGlobalError);
      } catch (error) {
        reportGlobalError(error);
      } finally {
        null !== prevTransition && null !== currentTransition.types && (prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
      }
    }
    __name(startTransition, "startTransition");
    function addTransitionType(type) {
      var transition = ReactSharedInternals.T;
      if (null !== transition) {
        var transitionTypes = transition.types;
        null === transitionTypes ? transition.types = [type] : -1 === transitionTypes.indexOf(type) && transitionTypes.push(type);
      } else startTransition(addTransitionType.bind(null, type));
    }
    __name(addTransitionType, "addTransitionType");
    var Children = {
      map: mapChildren,
      forEach: /* @__PURE__ */ __name(function(children, forEachFunc, forEachContext) {
        mapChildren(
          children,
          function() {
            forEachFunc.apply(this, arguments);
          },
          forEachContext
        );
      }, "forEach"),
      count: /* @__PURE__ */ __name(function(children) {
        var n = 0;
        mapChildren(children, function() {
          n++;
        });
        return n;
      }, "count"),
      toArray: /* @__PURE__ */ __name(function(children) {
        return mapChildren(children, function(child) {
          return child;
        }) || [];
      }, "toArray"),
      only: /* @__PURE__ */ __name(function(children) {
        if (!isValidElement(children))
          throw Error(
            "React.Children.only expected to receive a single React element child."
          );
        return children;
      }, "only")
    };
    exports.Activity = REACT_ACTIVITY_TYPE;
    exports.Children = Children;
    exports.Component = Component;
    exports.Fragment = REACT_FRAGMENT_TYPE;
    exports.Profiler = REACT_PROFILER_TYPE;
    exports.PureComponent = PureComponent;
    exports.StrictMode = REACT_STRICT_MODE_TYPE;
    exports.Suspense = REACT_SUSPENSE_TYPE;
    exports.ViewTransition = REACT_VIEW_TRANSITION_TYPE;
    exports.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = ReactSharedInternals;
    exports.__COMPILER_RUNTIME = {
      __proto__: null,
      c: /* @__PURE__ */ __name(function(size) {
        return ReactSharedInternals.H.useMemoCache(size);
      }, "c")
    };
    exports.addTransitionType = addTransitionType;
    exports.cache = function(fn) {
      return function() {
        return fn.apply(null, arguments);
      };
    };
    exports.cacheSignal = function() {
      return null;
    };
    exports.cloneElement = function(element, config, children) {
      if (null === element || void 0 === element)
        throw Error(
          "The argument must be a React element, but you passed " + element + "."
        );
      var props = assign({}, element.props), key = element.key;
      if (null != config)
        for (propName in void 0 !== config.key && (key = "" + config.key), config)
          !hasOwnProperty.call(config, propName) || "key" === propName || "__self" === propName || "__source" === propName || "ref" === propName && void 0 === config.ref || (props[propName] = config[propName]);
      var propName = arguments.length - 2;
      if (1 === propName) props.children = children;
      else if (1 < propName) {
        for (var childArray = Array(propName), i = 0; i < propName; i++)
          childArray[i] = arguments[i + 2];
        props.children = childArray;
      }
      return ReactElement(element.type, key, props);
    };
    exports.createContext = function(defaultValue) {
      defaultValue = {
        $$typeof: REACT_CONTEXT_TYPE,
        _currentValue: defaultValue,
        _currentValue2: defaultValue,
        _threadCount: 0,
        Provider: null,
        Consumer: null
      };
      defaultValue.Provider = defaultValue;
      defaultValue.Consumer = {
        $$typeof: REACT_CONSUMER_TYPE,
        _context: defaultValue
      };
      return defaultValue;
    };
    exports.createElement = function(type, config, children) {
      var propName, props = {}, key = null;
      if (null != config)
        for (propName in void 0 !== config.key && (key = "" + config.key), config)
          hasOwnProperty.call(config, propName) && "key" !== propName && "__self" !== propName && "__source" !== propName && (props[propName] = config[propName]);
      var childrenLength = arguments.length - 2;
      if (1 === childrenLength) props.children = children;
      else if (1 < childrenLength) {
        for (var childArray = Array(childrenLength), i = 0; i < childrenLength; i++)
          childArray[i] = arguments[i + 2];
        props.children = childArray;
      }
      if (type && type.defaultProps)
        for (propName in childrenLength = type.defaultProps, childrenLength)
          void 0 === props[propName] && (props[propName] = childrenLength[propName]);
      return ReactElement(type, key, props);
    };
    exports.createRef = function() {
      return { current: null };
    };
    exports.forwardRef = function(render) {
      return { $$typeof: REACT_FORWARD_REF_TYPE, render };
    };
    exports.isValidElement = isValidElement;
    exports.lazy = function(ctor) {
      return {
        $$typeof: REACT_LAZY_TYPE,
        _payload: { _status: -1, _result: ctor },
        _init: lazyInitializer
      };
    };
    exports.memo = function(type, compare) {
      return {
        $$typeof: REACT_MEMO_TYPE,
        type,
        compare: void 0 === compare ? null : compare
      };
    };
    exports.startTransition = startTransition;
    exports.unstable_useCacheRefresh = function() {
      return ReactSharedInternals.H.useCacheRefresh();
    };
    exports.use = function(usable) {
      return ReactSharedInternals.H.use(usable);
    };
    exports.useActionState = function(action, initialState, permalink) {
      return ReactSharedInternals.H.useActionState(action, initialState, permalink);
    };
    exports.useCallback = function(callback, deps) {
      return ReactSharedInternals.H.useCallback(callback, deps);
    };
    exports.useContext = function(Context) {
      return ReactSharedInternals.H.useContext(Context);
    };
    exports.useDebugValue = function() {
    };
    exports.useDeferredValue = function(value, initialValue) {
      return ReactSharedInternals.H.useDeferredValue(value, initialValue);
    };
    exports.useEffect = function(create, deps) {
      return ReactSharedInternals.H.useEffect(create, deps);
    };
    exports.useEffectEvent = function(callback) {
      return ReactSharedInternals.H.useEffectEvent(callback);
    };
    exports.useId = function() {
      return ReactSharedInternals.H.useId();
    };
    exports.useImperativeHandle = function(ref, create, deps) {
      return ReactSharedInternals.H.useImperativeHandle(ref, create, deps);
    };
    exports.useInsertionEffect = function(create, deps) {
      return ReactSharedInternals.H.useInsertionEffect(create, deps);
    };
    exports.useLayoutEffect = function(create, deps) {
      return ReactSharedInternals.H.useLayoutEffect(create, deps);
    };
    exports.useMemo = function(create, deps) {
      return ReactSharedInternals.H.useMemo(create, deps);
    };
    exports.useOptimistic = function(passthrough, reducer) {
      return ReactSharedInternals.H.useOptimistic(passthrough, reducer);
    };
    exports.useReducer = function(reducer, initialArg, init) {
      return ReactSharedInternals.H.useReducer(reducer, initialArg, init);
    };
    exports.useRef = function(initialValue) {
      return ReactSharedInternals.H.useRef(initialValue);
    };
    exports.useState = function(initialState) {
      return ReactSharedInternals.H.useState(initialState);
    };
    exports.useSyncExternalStore = function(subscribe, getSnapshot, getServerSnapshot) {
      return ReactSharedInternals.H.useSyncExternalStore(
        subscribe,
        getSnapshot,
        getServerSnapshot
      );
    };
    exports.useTransition = function() {
      return ReactSharedInternals.H.useTransition();
    };
    exports.version = "19.3.1";
  }
});

// node_modules/.pnpm/react@19.3.1/node_modules/react/cjs/react.development.js
var require_react_development = __commonJS({
  "node_modules/.pnpm/react@19.3.1/node_modules/react/cjs/react.development.js"(exports, module) {
    "use strict";
    "production" !== process.env.NODE_ENV && (function() {
      function defineDeprecationWarning(methodName, info) {
        Object.defineProperty(Component.prototype, methodName, {
          get: /* @__PURE__ */ __name(function() {
            console.warn(
              "%s(...) is deprecated in plain JavaScript React classes. %s",
              info[0],
              info[1]
            );
          }, "get")
        });
      }
      __name(defineDeprecationWarning, "defineDeprecationWarning");
      function getIteratorFn(maybeIterable) {
        if (null === maybeIterable || "object" !== typeof maybeIterable)
          return null;
        maybeIterable = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable["@@iterator"];
        return "function" === typeof maybeIterable ? maybeIterable : null;
      }
      __name(getIteratorFn, "getIteratorFn");
      function warnNoop(publicInstance, callerName) {
        publicInstance = (publicInstance = publicInstance.constructor) && (publicInstance.displayName || publicInstance.name) || "ReactClass";
        var warningKey = publicInstance + "." + callerName;
        didWarnStateUpdateForUnmountedComponent[warningKey] || (console.error(
          "Can't call %s on a component that is not yet mounted. This is a no-op, but it might indicate a bug in your application. Instead, assign to `this.state` directly or define a `state = {};` class property with the desired state in the %s component.",
          callerName,
          publicInstance
        ), didWarnStateUpdateForUnmountedComponent[warningKey] = true);
      }
      __name(warnNoop, "warnNoop");
      function Component(props, context, updater) {
        this.props = props;
        this.context = context;
        this.refs = emptyObject;
        this.updater = updater || ReactNoopUpdateQueue;
      }
      __name(Component, "Component");
      function ComponentDummy() {
      }
      __name(ComponentDummy, "ComponentDummy");
      function PureComponent(props, context, updater) {
        this.props = props;
        this.context = context;
        this.refs = emptyObject;
        this.updater = updater || ReactNoopUpdateQueue;
      }
      __name(PureComponent, "PureComponent");
      function noop() {
      }
      __name(noop, "noop");
      function testStringCoercion(value) {
        return "" + value;
      }
      __name(testStringCoercion, "testStringCoercion");
      function checkKeyStringCoercion(value) {
        try {
          testStringCoercion(value);
          var JSCompiler_inline_result = false;
        } catch (e) {
          JSCompiler_inline_result = true;
        }
        if (JSCompiler_inline_result) {
          JSCompiler_inline_result = console;
          var JSCompiler_temp_const = JSCompiler_inline_result.error;
          var JSCompiler_inline_result$jscomp$0 = "function" === typeof Symbol && Symbol.toStringTag && value[Symbol.toStringTag] || value.constructor.name || "Object";
          JSCompiler_temp_const.call(
            JSCompiler_inline_result,
            "The provided key is an unsupported type %s. This value must be coerced to a string before using it here.",
            JSCompiler_inline_result$jscomp$0
          );
          return testStringCoercion(value);
        }
      }
      __name(checkKeyStringCoercion, "checkKeyStringCoercion");
      function getComponentNameFromType(type) {
        if (null == type) return null;
        if ("function" === typeof type)
          return type.$$typeof === REACT_CLIENT_REFERENCE ? null : type.displayName || type.name || null;
        if ("string" === typeof type) return type;
        switch (type) {
          case REACT_FRAGMENT_TYPE:
            return "Fragment";
          case REACT_PROFILER_TYPE:
            return "Profiler";
          case REACT_STRICT_MODE_TYPE:
            return "StrictMode";
          case REACT_SUSPENSE_TYPE:
            return "Suspense";
          case REACT_SUSPENSE_LIST_TYPE:
            return "SuspenseList";
          case REACT_ACTIVITY_TYPE:
            return "Activity";
          case REACT_VIEW_TRANSITION_TYPE:
            return "ViewTransition";
        }
        if ("object" === typeof type)
          switch ("number" === typeof type.tag && console.error(
            "Received an unexpected object in getComponentNameFromType(). This is likely a bug in React. Please file an issue."
          ), type.$$typeof) {
            case REACT_PORTAL_TYPE:
              return "Portal";
            case REACT_CONTEXT_TYPE:
              return type.displayName || "Context";
            case REACT_CONSUMER_TYPE:
              return (type._context.displayName || "Context") + ".Consumer";
            case REACT_FORWARD_REF_TYPE:
              var innerType = type.render;
              type = type.displayName;
              type || (type = innerType.displayName || innerType.name || "", type = "" !== type ? "ForwardRef(" + type + ")" : "ForwardRef");
              return type;
            case REACT_MEMO_TYPE:
              return innerType = type.displayName || null, null !== innerType ? innerType : getComponentNameFromType(type.type) || "Memo";
            case REACT_LAZY_TYPE:
              innerType = type._payload;
              type = type._init;
              try {
                return getComponentNameFromType(type(innerType));
              } catch (x) {
              }
          }
        return null;
      }
      __name(getComponentNameFromType, "getComponentNameFromType");
      function getTaskName(type) {
        if (type === REACT_FRAGMENT_TYPE) return "<>";
        if ("object" === typeof type && null !== type && type.$$typeof === REACT_LAZY_TYPE)
          return "<...>";
        try {
          var name = getComponentNameFromType(type);
          return name ? "<" + name + ">" : "<...>";
        } catch (x) {
          return "<...>";
        }
      }
      __name(getTaskName, "getTaskName");
      function getOwner() {
        var dispatcher = ReactSharedInternals.A;
        return null === dispatcher ? null : dispatcher.getOwner();
      }
      __name(getOwner, "getOwner");
      function UnknownOwner() {
        return Error("react-stack-top-frame");
      }
      __name(UnknownOwner, "UnknownOwner");
      function hasValidKey(config) {
        if (hasOwnProperty.call(config, "key")) {
          var getter = Object.getOwnPropertyDescriptor(config, "key").get;
          if (getter && getter.isReactWarning) return false;
        }
        return void 0 !== config.key;
      }
      __name(hasValidKey, "hasValidKey");
      function defineKeyPropWarningGetter(props, displayName) {
        function warnAboutAccessingKey() {
          specialPropKeyWarningShown || (specialPropKeyWarningShown = true, console.error(
            "%s: `key` is not a prop. Trying to access it will result in `undefined` being returned. If you need to access the same value within the child component, you should pass it as a different prop. (https://react.dev/link/special-props)",
            displayName
          ));
        }
        __name(warnAboutAccessingKey, "warnAboutAccessingKey");
        warnAboutAccessingKey.isReactWarning = true;
        Object.defineProperty(props, "key", {
          get: warnAboutAccessingKey,
          configurable: true
        });
      }
      __name(defineKeyPropWarningGetter, "defineKeyPropWarningGetter");
      function elementRefGetterWithDeprecationWarning() {
        var componentName = getComponentNameFromType(this.type);
        didWarnAboutElementRef[componentName] || (didWarnAboutElementRef[componentName] = true, console.error(
          "Accessing element.ref was removed in React 19. ref is now a regular prop. It will be removed from the JSX Element type in a future release."
        ));
        componentName = this.props.ref;
        return void 0 !== componentName ? componentName : null;
      }
      __name(elementRefGetterWithDeprecationWarning, "elementRefGetterWithDeprecationWarning");
      function ReactElement(type, key, props, owner, debugStack, debugTask) {
        var refProp = props.ref;
        type = {
          $$typeof: REACT_ELEMENT_TYPE,
          type,
          key,
          props,
          _owner: owner
        };
        null !== (void 0 !== refProp ? refProp : null) ? Object.defineProperty(type, "ref", {
          enumerable: false,
          get: elementRefGetterWithDeprecationWarning
        }) : Object.defineProperty(type, "ref", { enumerable: false, value: null });
        type._store = {};
        Object.defineProperty(type._store, "validated", {
          configurable: false,
          enumerable: false,
          writable: true,
          value: 0
        });
        Object.defineProperty(type, "_debugInfo", {
          configurable: false,
          enumerable: false,
          writable: true,
          value: null
        });
        Object.defineProperty(type, "_debugStack", {
          configurable: false,
          enumerable: false,
          writable: true,
          value: debugStack
        });
        Object.defineProperty(type, "_debugTask", {
          configurable: false,
          enumerable: false,
          writable: true,
          value: debugTask
        });
        Object.freeze && (Object.freeze(type.props), Object.freeze(type));
        return type;
      }
      __name(ReactElement, "ReactElement");
      function cloneAndReplaceKey(oldElement, newKey) {
        newKey = ReactElement(
          oldElement.type,
          newKey,
          oldElement.props,
          oldElement._owner,
          oldElement._debugStack,
          oldElement._debugTask
        );
        oldElement._store && (newKey._store.validated = oldElement._store.validated);
        return newKey;
      }
      __name(cloneAndReplaceKey, "cloneAndReplaceKey");
      function validateChildKeys(node) {
        isValidElement(node) ? node._store && (node._store.validated = 1) : "object" === typeof node && null !== node && node.$$typeof === REACT_LAZY_TYPE && ("fulfilled" === node._payload.status ? isValidElement(node._payload.value) && node._payload.value._store && (node._payload.value._store.validated = 1) : node._store && (node._store.validated = 1));
      }
      __name(validateChildKeys, "validateChildKeys");
      function isValidElement(object3) {
        return "object" === typeof object3 && null !== object3 && object3.$$typeof === REACT_ELEMENT_TYPE;
      }
      __name(isValidElement, "isValidElement");
      function escape(key) {
        var escaperLookup = { "=": "=0", ":": "=2" };
        return "$" + key.replace(/[=:]/g, function(match) {
          return escaperLookup[match];
        });
      }
      __name(escape, "escape");
      function getElementKey(element, index) {
        return "object" === typeof element && null !== element && null != element.key ? (checkKeyStringCoercion(element.key), escape("" + element.key)) : index.toString(36);
      }
      __name(getElementKey, "getElementKey");
      function resolveThenable(thenable) {
        switch (thenable.status) {
          case "fulfilled":
            return thenable.value;
          case "rejected":
            throw thenable.reason;
          default:
            switch ("string" === typeof thenable.status ? thenable.then(noop, noop) : (thenable.status = "pending", thenable.then(
              function(fulfilledValue) {
                "pending" === thenable.status && (thenable.status = "fulfilled", thenable.value = fulfilledValue);
              },
              function(error) {
                "pending" === thenable.status && (thenable.status = "rejected", thenable.reason = error);
              }
            )), thenable.status) {
              case "fulfilled":
                return thenable.value;
              case "rejected":
                throw thenable.reason;
            }
        }
        throw thenable;
      }
      __name(resolveThenable, "resolveThenable");
      function mapIntoArray(children, array, escapedPrefix, nameSoFar, callback) {
        var type = typeof children;
        if ("undefined" === type || "boolean" === type) children = null;
        var invokeCallback = false;
        if (null === children) invokeCallback = true;
        else
          switch (type) {
            case "bigint":
            case "string":
            case "number":
              invokeCallback = true;
              break;
            case "object":
              switch (children.$$typeof) {
                case REACT_ELEMENT_TYPE:
                case REACT_PORTAL_TYPE:
                  invokeCallback = true;
                  break;
                case REACT_LAZY_TYPE:
                  return invokeCallback = children._init, mapIntoArray(
                    invokeCallback(children._payload),
                    array,
                    escapedPrefix,
                    nameSoFar,
                    callback
                  );
              }
          }
        if (invokeCallback) {
          invokeCallback = children;
          callback = callback(invokeCallback);
          var childKey = "" === nameSoFar ? "." + getElementKey(invokeCallback, 0) : nameSoFar;
          isArrayImpl(callback) ? (escapedPrefix = "", null != childKey && (escapedPrefix = childKey.replace(userProvidedKeyEscapeRegex, "$&/") + "/"), mapIntoArray(callback, array, escapedPrefix, "", function(c) {
            return c;
          })) : null != callback && (isValidElement(callback) && (null != callback.key && (invokeCallback && invokeCallback.key === callback.key || checkKeyStringCoercion(callback.key)), escapedPrefix = cloneAndReplaceKey(
            callback,
            escapedPrefix + (null == callback.key || invokeCallback && invokeCallback.key === callback.key ? "" : ("" + callback.key).replace(
              userProvidedKeyEscapeRegex,
              "$&/"
            ) + "/") + childKey
          ), "" !== nameSoFar && null != invokeCallback && isValidElement(invokeCallback) && null == invokeCallback.key && invokeCallback._store && !invokeCallback._store.validated && (escapedPrefix._store.validated = 2), callback = escapedPrefix), array.push(callback));
          return 1;
        }
        invokeCallback = 0;
        childKey = "" === nameSoFar ? "." : nameSoFar + ":";
        if (isArrayImpl(children))
          for (var i = 0; i < children.length; i++)
            nameSoFar = children[i], type = childKey + getElementKey(nameSoFar, i), invokeCallback += mapIntoArray(
              nameSoFar,
              array,
              escapedPrefix,
              type,
              callback
            );
        else if (i = getIteratorFn(children), "function" === typeof i)
          for (i === children.entries && (didWarnAboutMaps || console.warn(
            "Using Maps as children is not supported. Use an array of keyed ReactElements instead."
          ), didWarnAboutMaps = true), children = i.call(children), i = 0; !(nameSoFar = children.next()).done; )
            nameSoFar = nameSoFar.value, type = childKey + getElementKey(nameSoFar, i++), invokeCallback += mapIntoArray(
              nameSoFar,
              array,
              escapedPrefix,
              type,
              callback
            );
        else if ("object" === type) {
          if ("function" === typeof children.then)
            return mapIntoArray(
              resolveThenable(children),
              array,
              escapedPrefix,
              nameSoFar,
              callback
            );
          array = String(children);
          throw Error(
            "Objects are not valid as a React child (found: " + ("[object Object]" === array ? "object with keys {" + Object.keys(children).join(", ") + "}" : array) + "). If you meant to render a collection of children, use an array instead."
          );
        }
        return invokeCallback;
      }
      __name(mapIntoArray, "mapIntoArray");
      function mapChildren(children, func, context) {
        if (null == children) return children;
        var result = [], count = 0;
        mapIntoArray(children, result, "", "", function(child) {
          return func.call(context, child, count++);
        });
        return result;
      }
      __name(mapChildren, "mapChildren");
      function lazyInitializer(payload) {
        if (-1 === payload._status) {
          var resolveDebugValue = null, rejectDebugValue = null, ioInfo = payload._ioInfo;
          null != ioInfo && (ioInfo.start = ioInfo.end = performance.now(), ioInfo.value = new Promise(function(resolve2, reject) {
            resolveDebugValue = resolve2;
            rejectDebugValue = reject;
          }));
          ioInfo = payload._result;
          var thenable = ioInfo();
          thenable.then(
            function(moduleObject) {
              if (0 === payload._status || -1 === payload._status) {
                payload._status = 1;
                payload._result = moduleObject;
                var _ioInfo = payload._ioInfo;
                if (null != _ioInfo) {
                  _ioInfo.end = performance.now();
                  var debugValue = null == moduleObject ? void 0 : moduleObject.default;
                  resolveDebugValue(debugValue);
                  _ioInfo.value.status = "fulfilled";
                  _ioInfo.value.value = debugValue;
                }
                void 0 === thenable.status && (thenable.status = "fulfilled", thenable.value = moduleObject);
              }
            },
            function(error) {
              if (0 === payload._status || -1 === payload._status) {
                payload._status = 2;
                payload._result = error;
                var _ioInfo2 = payload._ioInfo;
                null != _ioInfo2 && (_ioInfo2.end = performance.now(), _ioInfo2.value.then(noop, noop), rejectDebugValue(error), _ioInfo2.value.status = "rejected", _ioInfo2.value.reason = error);
                void 0 === thenable.status && (thenable.status = "rejected", thenable.reason = error);
              }
            }
          );
          ioInfo = payload._ioInfo;
          if (null != ioInfo) {
            var displayName = thenable.displayName;
            "string" === typeof displayName && (ioInfo.name = displayName);
          }
          -1 === payload._status && (payload._status = 0, payload._result = thenable);
        }
        if (1 === payload._status)
          return ioInfo = payload._result, void 0 === ioInfo && console.error(
            "lazy: Expected the result of a dynamic import() call. Instead received: %s\n\nYour code should look like: \n  const MyComponent = lazy(() => import('./MyComponent'))\n\nDid you accidentally put curly braces around the import?",
            ioInfo
          ), "default" in ioInfo || console.error(
            "lazy: Expected the result of a dynamic import() call. Instead received: %s\n\nYour code should look like: \n  const MyComponent = lazy(() => import('./MyComponent'))",
            ioInfo
          ), ioInfo.default;
        throw payload._result;
      }
      __name(lazyInitializer, "lazyInitializer");
      function resolveDispatcher() {
        var dispatcher = ReactSharedInternals.H;
        null === dispatcher && console.error(
          "Invalid hook call. Hooks can only be called inside of the body of a function component. This could happen for one of the following reasons:\n1. You might have mismatching versions of React and the renderer (such as React DOM)\n2. You might be breaking the Rules of Hooks\n3. You might have more than one copy of React in the same app\nSee https://react.dev/link/invalid-hook-call for tips about how to debug and fix this problem."
        );
        return dispatcher;
      }
      __name(resolveDispatcher, "resolveDispatcher");
      function releaseAsyncTransition() {
        ReactSharedInternals.asyncTransitions--;
      }
      __name(releaseAsyncTransition, "releaseAsyncTransition");
      function startTransition(scope) {
        var prevTransition = ReactSharedInternals.T, currentTransition = {};
        currentTransition.types = null !== prevTransition ? prevTransition.types : null;
        currentTransition._updatedFibers = /* @__PURE__ */ new Set();
        ReactSharedInternals.T = currentTransition;
        try {
          var returnValue = scope(), onStartTransitionFinish = ReactSharedInternals.S;
          null !== onStartTransitionFinish && onStartTransitionFinish(currentTransition, returnValue);
          "object" === typeof returnValue && null !== returnValue && "function" === typeof returnValue.then && (ReactSharedInternals.asyncTransitions++, returnValue.then(releaseAsyncTransition, releaseAsyncTransition), returnValue.then(noop, reportGlobalError));
        } catch (error) {
          reportGlobalError(error);
        } finally {
          null === prevTransition && currentTransition._updatedFibers && (scope = currentTransition._updatedFibers.size, currentTransition._updatedFibers.clear(), 10 < scope && console.warn(
            "Detected a large number of updates inside startTransition. If this is due to a subscription please re-write it to use React provided hooks. Otherwise concurrent mode guarantees are off the table."
          )), null !== prevTransition && null !== currentTransition.types && (null !== prevTransition.types && prevTransition.types !== currentTransition.types && console.error(
            "We expected inner Transitions to have transferred the outer types set and that you cannot add to the outer Transition while inside the inner.This is a bug in React."
          ), prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
        }
      }
      __name(startTransition, "startTransition");
      function addTransitionType(type) {
        var transition = ReactSharedInternals.T;
        if (null !== transition) {
          var transitionTypes = transition.types;
          null === transitionTypes ? transition.types = [type] : -1 === transitionTypes.indexOf(type) && transitionTypes.push(type);
        } else
          0 === ReactSharedInternals.asyncTransitions && console.error(
            "addTransitionType can only be called inside a `startTransition()` callback. It must be associated with a specific Transition."
          ), startTransition(addTransitionType.bind(null, type));
      }
      __name(addTransitionType, "addTransitionType");
      function enqueueTask(task) {
        if (null === enqueueTaskImpl)
          try {
            var requireString = ("require" + Math.random()).slice(0, 7);
            enqueueTaskImpl = (module && module[requireString]).call(
              module,
              "timers"
            ).setImmediate;
          } catch (_err) {
            enqueueTaskImpl = /* @__PURE__ */ __name(function(callback) {
              false === didWarnAboutMessageChannel && (didWarnAboutMessageChannel = true, "undefined" === typeof MessageChannel && console.error(
                "This browser does not have a MessageChannel implementation, so enqueuing tasks via await act(async () => ...) will fail. Please file an issue at https://github.com/facebook/react/issues if you encounter this warning."
              ));
              var channel = new MessageChannel();
              channel.port1.onmessage = callback;
              channel.port2.postMessage(void 0);
            }, "enqueueTaskImpl");
          }
        return enqueueTaskImpl(task);
      }
      __name(enqueueTask, "enqueueTask");
      function aggregateErrors(errors) {
        return 1 < errors.length && "function" === typeof AggregateError ? new AggregateError(errors) : errors[0];
      }
      __name(aggregateErrors, "aggregateErrors");
      function popActScope(prevActQueue, prevActScopeDepth) {
        prevActScopeDepth !== actScopeDepth - 1 && console.error(
          "You seem to have overlapping act() calls, this is not supported. Be sure to await previous act() calls before making a new one. "
        );
        actScopeDepth = prevActScopeDepth;
      }
      __name(popActScope, "popActScope");
      function recursivelyFlushAsyncActWork(returnValue, resolve2, reject) {
        var queue = ReactSharedInternals.actQueue;
        if (null !== queue)
          if (0 !== queue.length)
            try {
              flushActQueue(queue);
              enqueueTask(function() {
                return recursivelyFlushAsyncActWork(returnValue, resolve2, reject);
              });
              return;
            } catch (error) {
              ReactSharedInternals.thrownErrors.push(error);
            }
          else ReactSharedInternals.actQueue = null;
        0 < ReactSharedInternals.thrownErrors.length ? (queue = aggregateErrors(ReactSharedInternals.thrownErrors), ReactSharedInternals.thrownErrors.length = 0, reject(queue)) : resolve2(returnValue);
      }
      __name(recursivelyFlushAsyncActWork, "recursivelyFlushAsyncActWork");
      function flushActQueue(queue) {
        if (!isFlushing) {
          isFlushing = true;
          var i = 0;
          try {
            for (; i < queue.length; i++) {
              var callback = queue[i];
              do {
                ReactSharedInternals.didUsePromise = false;
                var continuation = callback(false);
                if (null !== continuation) {
                  if (ReactSharedInternals.didUsePromise) {
                    queue[i] = callback;
                    queue.splice(0, i);
                    return;
                  }
                  callback = continuation;
                } else break;
              } while (1);
            }
            queue.length = 0;
          } catch (error) {
            queue.splice(0, i + 1), ReactSharedInternals.thrownErrors.push(error);
          } finally {
            isFlushing = false;
          }
        }
      }
      __name(flushActQueue, "flushActQueue");
      "undefined" !== typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ && "function" === typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart && __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart(Error());
      var REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element"), REACT_PORTAL_TYPE = Symbol.for("react.portal"), REACT_FRAGMENT_TYPE = Symbol.for("react.fragment"), REACT_STRICT_MODE_TYPE = Symbol.for("react.strict_mode"), REACT_PROFILER_TYPE = Symbol.for("react.profiler"), REACT_CONSUMER_TYPE = Symbol.for("react.consumer"), REACT_CONTEXT_TYPE = Symbol.for("react.context"), REACT_FORWARD_REF_TYPE = Symbol.for("react.forward_ref"), REACT_SUSPENSE_TYPE = Symbol.for("react.suspense"), REACT_SUSPENSE_LIST_TYPE = Symbol.for("react.suspense_list"), REACT_MEMO_TYPE = Symbol.for("react.memo"), REACT_LAZY_TYPE = Symbol.for("react.lazy"), REACT_ACTIVITY_TYPE = Symbol.for("react.activity"), REACT_VIEW_TRANSITION_TYPE = Symbol.for("react.view_transition"), MAYBE_ITERATOR_SYMBOL = Symbol.iterator, didWarnStateUpdateForUnmountedComponent = {}, ReactNoopUpdateQueue = {
        isMounted: /* @__PURE__ */ __name(function() {
          return false;
        }, "isMounted"),
        enqueueForceUpdate: /* @__PURE__ */ __name(function(publicInstance) {
          warnNoop(publicInstance, "forceUpdate");
        }, "enqueueForceUpdate"),
        enqueueReplaceState: /* @__PURE__ */ __name(function(publicInstance) {
          warnNoop(publicInstance, "replaceState");
        }, "enqueueReplaceState"),
        enqueueSetState: /* @__PURE__ */ __name(function(publicInstance) {
          warnNoop(publicInstance, "setState");
        }, "enqueueSetState")
      }, assign = Object.assign, emptyObject = {};
      Object.freeze(emptyObject);
      Component.prototype.isReactComponent = {};
      Component.prototype.setState = function(partialState, callback) {
        if ("object" !== typeof partialState && "function" !== typeof partialState && null != partialState)
          throw Error(
            "takes an object of state variables to update or a function which returns an object of state variables."
          );
        this.updater.enqueueSetState(this, partialState, callback, "setState");
      };
      Component.prototype.forceUpdate = function(callback) {
        this.updater.enqueueForceUpdate(this, callback, "forceUpdate");
      };
      var deprecatedAPIs = {
        isMounted: [
          "isMounted",
          "Instead, make sure to clean up subscriptions and pending requests in componentWillUnmount to prevent memory leaks."
        ],
        replaceState: [
          "replaceState",
          "Refactor your code to use setState instead (see https://github.com/facebook/react/issues/3236)."
        ]
      };
      for (fnName in deprecatedAPIs)
        deprecatedAPIs.hasOwnProperty(fnName) && defineDeprecationWarning(fnName, deprecatedAPIs[fnName]);
      ComponentDummy.prototype = Component.prototype;
      deprecatedAPIs = PureComponent.prototype = new ComponentDummy();
      deprecatedAPIs.constructor = PureComponent;
      assign(deprecatedAPIs, Component.prototype);
      deprecatedAPIs.isPureReactComponent = true;
      var isArrayImpl = Array.isArray, REACT_CLIENT_REFERENCE = Symbol.for("react.client.reference"), ReactSharedInternals = {
        H: null,
        A: null,
        T: null,
        S: null,
        actQueue: null,
        asyncTransitions: 0,
        isBatchingLegacy: false,
        didScheduleLegacyUpdate: false,
        didUsePromise: false,
        thrownErrors: [],
        getCurrentStack: null,
        recentlyCreatedOwnerStacks: 0
      }, hasOwnProperty = Object.prototype.hasOwnProperty, createTask = console.createTask ? console.createTask : function() {
        return null;
      };
      deprecatedAPIs = {
        react_stack_bottom_frame: /* @__PURE__ */ __name(function(callStackForError) {
          return callStackForError();
        }, "react_stack_bottom_frame")
      };
      var specialPropKeyWarningShown, didWarnAboutOldJSXRuntime;
      var didWarnAboutElementRef = {};
      var unknownOwnerDebugStack = deprecatedAPIs.react_stack_bottom_frame.bind(
        deprecatedAPIs,
        UnknownOwner
      )();
      var unknownOwnerDebugTask = createTask(getTaskName(UnknownOwner));
      var didWarnAboutMaps = false, userProvidedKeyEscapeRegex = /\/+/g, reportGlobalError = "function" === typeof reportError ? reportError : function(error) {
        if ("object" === typeof window && "function" === typeof window.ErrorEvent) {
          var event = new window.ErrorEvent("error", {
            bubbles: true,
            cancelable: true,
            message: "object" === typeof error && null !== error && "string" === typeof error.message ? String(error.message) : String(error),
            error
          });
          if (!window.dispatchEvent(event)) return;
        } else if ("object" === typeof process && "function" === typeof process.emit) {
          process.emit("uncaughtException", error);
          return;
        }
        console.error(error);
      }, didWarnAboutMessageChannel = false, enqueueTaskImpl = null, actScopeDepth = 0, didWarnNoAwaitAct = false, isFlushing = false, queueSeveralMicrotasks = "function" === typeof queueMicrotask ? function(callback) {
        queueMicrotask(function() {
          return queueMicrotask(callback);
        });
      } : enqueueTask;
      deprecatedAPIs = Object.freeze({
        __proto__: null,
        c: /* @__PURE__ */ __name(function(size) {
          return resolveDispatcher().useMemoCache(size);
        }, "c")
      });
      var fnName = {
        map: mapChildren,
        forEach: /* @__PURE__ */ __name(function(children, forEachFunc, forEachContext) {
          mapChildren(
            children,
            function() {
              forEachFunc.apply(this, arguments);
            },
            forEachContext
          );
        }, "forEach"),
        count: /* @__PURE__ */ __name(function(children) {
          var n = 0;
          mapChildren(children, function() {
            n++;
          });
          return n;
        }, "count"),
        toArray: /* @__PURE__ */ __name(function(children) {
          return mapChildren(children, function(child) {
            return child;
          }) || [];
        }, "toArray"),
        only: /* @__PURE__ */ __name(function(children) {
          if (!isValidElement(children))
            throw Error(
              "React.Children.only expected to receive a single React element child."
            );
          return children;
        }, "only")
      };
      exports.Activity = REACT_ACTIVITY_TYPE;
      exports.Children = fnName;
      exports.Component = Component;
      exports.Fragment = REACT_FRAGMENT_TYPE;
      exports.Profiler = REACT_PROFILER_TYPE;
      exports.PureComponent = PureComponent;
      exports.StrictMode = REACT_STRICT_MODE_TYPE;
      exports.Suspense = REACT_SUSPENSE_TYPE;
      exports.ViewTransition = REACT_VIEW_TRANSITION_TYPE;
      exports.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = ReactSharedInternals;
      exports.__COMPILER_RUNTIME = deprecatedAPIs;
      exports.act = function(callback) {
        var prevActQueue = ReactSharedInternals.actQueue, prevActScopeDepth = actScopeDepth;
        actScopeDepth++;
        var queue = ReactSharedInternals.actQueue = null !== prevActQueue ? prevActQueue : [], didAwaitActCall = false;
        try {
          var result = callback();
        } catch (error) {
          ReactSharedInternals.thrownErrors.push(error);
        }
        if (0 < ReactSharedInternals.thrownErrors.length)
          throw popActScope(prevActQueue, prevActScopeDepth), callback = aggregateErrors(ReactSharedInternals.thrownErrors), ReactSharedInternals.thrownErrors.length = 0, callback;
        if (null !== result && "object" === typeof result && "function" === typeof result.then) {
          var thenable = result;
          queueSeveralMicrotasks(function() {
            didAwaitActCall || didWarnNoAwaitAct || (didWarnNoAwaitAct = true, console.error(
              "You called act(async () => ...) without await. This could lead to unexpected testing behaviour, interleaving multiple act calls and mixing their scopes. You should - await act(async () => ...);"
            ));
          });
          return {
            then: /* @__PURE__ */ __name(function(resolve2, reject) {
              didAwaitActCall = true;
              thenable.then(
                function(returnValue) {
                  popActScope(prevActQueue, prevActScopeDepth);
                  if (0 === prevActScopeDepth) {
                    try {
                      flushActQueue(queue), enqueueTask(function() {
                        return recursivelyFlushAsyncActWork(
                          returnValue,
                          resolve2,
                          reject
                        );
                      });
                    } catch (error$0) {
                      ReactSharedInternals.thrownErrors.push(error$0);
                    }
                    if (0 < ReactSharedInternals.thrownErrors.length) {
                      var _thrownError = aggregateErrors(
                        ReactSharedInternals.thrownErrors
                      );
                      ReactSharedInternals.thrownErrors.length = 0;
                      reject(_thrownError);
                    }
                  } else resolve2(returnValue);
                },
                function(error) {
                  popActScope(prevActQueue, prevActScopeDepth);
                  0 < ReactSharedInternals.thrownErrors.length ? (error = aggregateErrors(
                    ReactSharedInternals.thrownErrors
                  ), ReactSharedInternals.thrownErrors.length = 0, reject(error)) : reject(error);
                }
              );
            }, "then")
          };
        }
        var returnValue$jscomp$0 = result;
        popActScope(prevActQueue, prevActScopeDepth);
        0 === prevActScopeDepth && (flushActQueue(queue), 0 !== queue.length && queueSeveralMicrotasks(function() {
          didAwaitActCall || didWarnNoAwaitAct || (didWarnNoAwaitAct = true, console.error(
            "A component suspended inside an `act` scope, but the `act` call was not awaited. When testing React components that depend on asynchronous data, you must await the result:\n\nawait act(() => ...)"
          ));
        }), ReactSharedInternals.actQueue = null);
        if (0 < ReactSharedInternals.thrownErrors.length)
          throw callback = aggregateErrors(ReactSharedInternals.thrownErrors), ReactSharedInternals.thrownErrors.length = 0, callback;
        return {
          then: /* @__PURE__ */ __name(function(resolve2, reject) {
            didAwaitActCall = true;
            0 === prevActScopeDepth ? (ReactSharedInternals.actQueue = queue, enqueueTask(function() {
              return recursivelyFlushAsyncActWork(
                returnValue$jscomp$0,
                resolve2,
                reject
              );
            })) : resolve2(returnValue$jscomp$0);
          }, "then")
        };
      };
      exports.addTransitionType = addTransitionType;
      exports.cache = function(fn) {
        return function() {
          return fn.apply(null, arguments);
        };
      };
      exports.cacheSignal = function() {
        return null;
      };
      exports.captureOwnerStack = function() {
        var getCurrentStack = ReactSharedInternals.getCurrentStack;
        return null === getCurrentStack ? null : getCurrentStack();
      };
      exports.cloneElement = function(element, config, children) {
        if (null === element || void 0 === element)
          throw Error(
            "The argument must be a React element, but you passed " + element + "."
          );
        var props = assign({}, element.props), key = element.key, owner = element._owner;
        if (null != config) {
          var JSCompiler_inline_result;
          a: {
            if (hasOwnProperty.call(config, "ref") && (JSCompiler_inline_result = Object.getOwnPropertyDescriptor(
              config,
              "ref"
            ).get) && JSCompiler_inline_result.isReactWarning) {
              JSCompiler_inline_result = false;
              break a;
            }
            JSCompiler_inline_result = void 0 !== config.ref;
          }
          JSCompiler_inline_result && (owner = getOwner());
          hasValidKey(config) && (checkKeyStringCoercion(config.key), key = "" + config.key);
          for (propName in config)
            !hasOwnProperty.call(config, propName) || "key" === propName || "__self" === propName || "__source" === propName || "ref" === propName && void 0 === config.ref || (props[propName] = config[propName]);
        }
        var propName = arguments.length - 2;
        if (1 === propName) props.children = children;
        else if (1 < propName) {
          JSCompiler_inline_result = Array(propName);
          for (var i = 0; i < propName; i++)
            JSCompiler_inline_result[i] = arguments[i + 2];
          props.children = JSCompiler_inline_result;
        }
        props = ReactElement(
          element.type,
          key,
          props,
          owner,
          element._debugStack,
          element._debugTask
        );
        for (key = 2; key < arguments.length; key++)
          validateChildKeys(arguments[key]);
        return props;
      };
      exports.createContext = function(defaultValue) {
        defaultValue = {
          $$typeof: REACT_CONTEXT_TYPE,
          _currentValue: defaultValue,
          _currentValue2: defaultValue,
          _threadCount: 0,
          Provider: null,
          Consumer: null
        };
        defaultValue.Provider = defaultValue;
        defaultValue.Consumer = {
          $$typeof: REACT_CONSUMER_TYPE,
          _context: defaultValue
        };
        defaultValue._currentRenderer = null;
        defaultValue._currentRenderer2 = null;
        return defaultValue;
      };
      exports.createElement = function(type, config, children) {
        for (var i = 2; i < arguments.length; i++)
          validateChildKeys(arguments[i]);
        var propName;
        i = {};
        var key = null;
        if (null != config)
          for (propName in didWarnAboutOldJSXRuntime || !("__self" in config) || "key" in config || (didWarnAboutOldJSXRuntime = true, console.warn(
            "Your app (or one of its dependencies) is using an outdated JSX transform. Update to the modern JSX transform for faster performance: https://react.dev/link/new-jsx-transform"
          )), hasValidKey(config) && (checkKeyStringCoercion(config.key), key = "" + config.key), config)
            hasOwnProperty.call(config, propName) && "key" !== propName && "__self" !== propName && "__source" !== propName && (i[propName] = config[propName]);
        var childrenLength = arguments.length - 2;
        if (1 === childrenLength) i.children = children;
        else if (1 < childrenLength) {
          for (var childArray = Array(childrenLength), _i = 0; _i < childrenLength; _i++)
            childArray[_i] = arguments[_i + 2];
          Object.freeze && Object.freeze(childArray);
          i.children = childArray;
        }
        if (type && type.defaultProps)
          for (propName in childrenLength = type.defaultProps, childrenLength)
            void 0 === i[propName] && (i[propName] = childrenLength[propName]);
        key && defineKeyPropWarningGetter(
          i,
          "function" === typeof type ? type.displayName || type.name || "Unknown" : type
        );
        (propName = 1e4 > ReactSharedInternals.recentlyCreatedOwnerStacks++) ? (childArray = Error.stackTraceLimit, Error.stackTraceLimit = 10, childrenLength = Error("react-stack-top-frame"), Error.stackTraceLimit = childArray) : childrenLength = unknownOwnerDebugStack;
        return ReactElement(
          type,
          key,
          i,
          getOwner(),
          childrenLength,
          propName ? createTask(getTaskName(type)) : unknownOwnerDebugTask
        );
      };
      exports.createRef = function() {
        var refObject = { current: null };
        Object.seal(refObject);
        return refObject;
      };
      exports.forwardRef = function(render) {
        null != render && render.$$typeof === REACT_MEMO_TYPE ? console.error(
          "forwardRef requires a render function but received a `memo` component. Instead of forwardRef(memo(...)), use memo(forwardRef(...))."
        ) : "function" !== typeof render ? console.error(
          "forwardRef requires a render function but was given %s.",
          null === render ? "null" : typeof render
        ) : 0 !== render.length && 2 !== render.length && console.error(
          "forwardRef render functions accept exactly two parameters: props and ref. %s",
          1 === render.length ? "Did you forget to use the ref parameter?" : "Any additional parameter will be undefined."
        );
        null != render && null != render.defaultProps && console.error(
          "forwardRef render functions do not support defaultProps. Did you accidentally pass a React component?"
        );
        var elementType = { $$typeof: REACT_FORWARD_REF_TYPE, render }, ownName;
        Object.defineProperty(elementType, "displayName", {
          enumerable: false,
          configurable: true,
          get: /* @__PURE__ */ __name(function() {
            return ownName;
          }, "get"),
          set: /* @__PURE__ */ __name(function(name) {
            ownName = name;
            render.name || render.displayName || (Object.defineProperty(render, "name", { value: name }), render.displayName = name);
          }, "set")
        });
        return elementType;
      };
      exports.isValidElement = isValidElement;
      exports.lazy = function(ctor) {
        ctor = { _status: -1, _result: ctor };
        var lazyType = {
          $$typeof: REACT_LAZY_TYPE,
          _payload: ctor,
          _init: lazyInitializer
        }, ioInfo = {
          name: "lazy",
          start: -1,
          end: -1,
          value: null,
          owner: null,
          debugStack: Error("react-stack-top-frame"),
          debugTask: console.createTask ? console.createTask("lazy()") : null
        };
        ctor._ioInfo = ioInfo;
        lazyType._debugInfo = [{ awaited: ioInfo }];
        return lazyType;
      };
      exports.memo = function(type, compare) {
        null == type && console.error(
          "memo: The first argument must be a component. Instead received: %s",
          null === type ? "null" : typeof type
        );
        compare = {
          $$typeof: REACT_MEMO_TYPE,
          type,
          compare: void 0 === compare ? null : compare
        };
        var ownName;
        Object.defineProperty(compare, "displayName", {
          enumerable: false,
          configurable: true,
          get: /* @__PURE__ */ __name(function() {
            return ownName;
          }, "get"),
          set: /* @__PURE__ */ __name(function(name) {
            ownName = name;
            type.name || type.displayName || (Object.defineProperty(type, "name", { value: name }), type.displayName = name);
          }, "set")
        });
        return compare;
      };
      exports.startTransition = startTransition;
      exports.unstable_useCacheRefresh = function() {
        return resolveDispatcher().useCacheRefresh();
      };
      exports.use = function(usable) {
        return resolveDispatcher().use(usable);
      };
      exports.useActionState = function(action, initialState, permalink) {
        return resolveDispatcher().useActionState(
          action,
          initialState,
          permalink
        );
      };
      exports.useCallback = function(callback, deps) {
        return resolveDispatcher().useCallback(callback, deps);
      };
      exports.useContext = function(Context) {
        var dispatcher = resolveDispatcher();
        Context.$$typeof === REACT_CONSUMER_TYPE && console.error(
          "Calling useContext(Context.Consumer) is not supported and will cause bugs. Did you mean to call useContext(Context) instead?"
        );
        return dispatcher.useContext(Context);
      };
      exports.useDebugValue = function(value, formatterFn) {
        return resolveDispatcher().useDebugValue(value, formatterFn);
      };
      exports.useDeferredValue = function(value, initialValue) {
        return resolveDispatcher().useDeferredValue(value, initialValue);
      };
      exports.useEffect = function(create, deps) {
        null == create && console.warn(
          "React Hook useEffect requires an effect callback. Did you forget to pass a callback to the hook?"
        );
        return resolveDispatcher().useEffect(create, deps);
      };
      exports.useEffectEvent = function(callback) {
        return resolveDispatcher().useEffectEvent(callback);
      };
      exports.useId = function() {
        return resolveDispatcher().useId();
      };
      exports.useImperativeHandle = function(ref, create, deps) {
        return resolveDispatcher().useImperativeHandle(ref, create, deps);
      };
      exports.useInsertionEffect = function(create, deps) {
        null == create && console.warn(
          "React Hook useInsertionEffect requires an effect callback. Did you forget to pass a callback to the hook?"
        );
        return resolveDispatcher().useInsertionEffect(create, deps);
      };
      exports.useLayoutEffect = function(create, deps) {
        null == create && console.warn(
          "React Hook useLayoutEffect requires an effect callback. Did you forget to pass a callback to the hook?"
        );
        return resolveDispatcher().useLayoutEffect(create, deps);
      };
      exports.useMemo = function(create, deps) {
        return resolveDispatcher().useMemo(create, deps);
      };
      exports.useOptimistic = function(passthrough, reducer) {
        return resolveDispatcher().useOptimistic(passthrough, reducer);
      };
      exports.useReducer = function(reducer, initialArg, init) {
        return resolveDispatcher().useReducer(reducer, initialArg, init);
      };
      exports.useRef = function(initialValue) {
        return resolveDispatcher().useRef(initialValue);
      };
      exports.useState = function(initialState) {
        return resolveDispatcher().useState(initialState);
      };
      exports.useSyncExternalStore = function(subscribe, getSnapshot, getServerSnapshot) {
        return resolveDispatcher().useSyncExternalStore(
          subscribe,
          getSnapshot,
          getServerSnapshot
        );
      };
      exports.useTransition = function() {
        return resolveDispatcher().useTransition();
      };
      exports.version = "19.3.1";
      "undefined" !== typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ && "function" === typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop && __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop(Error());
    })();
  }
});

// node_modules/.pnpm/react@19.3.1/node_modules/react/index.js
var require_react = __commonJS({
  "node_modules/.pnpm/react@19.3.1/node_modules/react/index.js"(exports, module) {
    "use strict";
    if (process.env.NODE_ENV === "production") {
      module.exports = require_react_production();
    } else {
      module.exports = require_react_development();
    }
  }
});

// src/agy/sidecar.ts
import { execFile as execFile2 } from "node:child_process";
import { existsSync as existsSync4, readFileSync as readFileSync3, realpathSync } from "node:fs";
import { homedir as homedir4 } from "node:os";
import { dirname as dirname3, join as join6 } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

// src/core/files.ts
import { constants } from "node:fs";
import { lstat, mkdir as mkdir2, open, readdir as readdir2, realpath, rename as rename2, stat, unlink } from "node:fs/promises";
import { homedir } from "node:os";
import { basename, dirname, extname, isAbsolute as isAbsolute2, join as join2, relative, resolve, sep } from "node:path";
import { randomBytes as randomBytes2 } from "node:crypto";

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

// src/core/bindings.ts
import { randomBytes } from "node:crypto";
import { mkdir, readdir, rename, rmdir } from "node:fs/promises";
import { isAbsolute, join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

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
function taskByCode(records, code) {
  validateTaskCode(code);
  const key = taskCodeKey(code);
  const matches = records.filter(({ task }) => taskCodeKey(task.code) === key);
  if (!matches.length) throw new TaskError("task_not_found", `\u6CA1\u6709\u4EE3\u53F7\u4E3A ${code} \u7684\u4EFB\u52A1\u3002`);
  if (matches.length > 1) throw new TaskError("duplicate_code", `\u4EFB\u52A1\u4EE3\u53F7 ${code} \u91CD\u590D\u3002`);
  return matches[0];
}
__name(taskByCode, "taskByCode");
function validateTaskCode(code) {
  if (typeof code !== "string" || !isValidTaskCode(code)) {
    throw new TaskError(
      "invalid_document",
      'Task code must be 1\u201324 characters of letters, digits, ".", "_" or "-", starting with a letter or digit.'
    );
  }
}
__name(validateTaskCode, "validateTaskCode");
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
  return new Map(tasks.map((task) => [task.code, task.code]));
}
__name(resolveTaskCodes, "resolveTaskCodes");
function assertUniqueExplicitCode(tasks, code, previousCode) {
  const key = taskCodeKey(code);
  const conflict = tasks.find(
    (task) => task.code !== previousCode && taskCodeKey(task.code) === key
  );
  if (conflict) {
    throw new TaskError("duplicate_code", `Task code ${code} is already used by ${conflict.title}.`);
  }
}
__name(assertUniqueExplicitCode, "assertUniqueExplicitCode");
function allocateCodeForCreate(tasks, parentCode, requestedCode) {
  if (requestedCode !== void 0 && requestedCode.trim() !== "") {
    validateTaskCode(requestedCode);
    const normalized = normalizeTaskCode(requestedCode);
    assertUniqueExplicitCode(tasks, normalized);
    return normalized;
  }
  const usedKeys = new Set(tasks.map((task) => taskCodeKey(task.code)));
  if (parentCode) {
    const child = nextChildCode(parentCode, usedKeys);
    if (isValidTaskCode(child)) return child;
  }
  return nextTopLevelCode(usedKeys);
}
__name(allocateCodeForCreate, "allocateCodeForCreate");

// src/core/bindings.ts
function validName(value) {
  return typeof value === "string" && !!value.trim() && value.length <= 500 && !value.includes("\0");
}
__name(validName, "validName");
function assertSessionId(value) {
  if (!validName(value)) throw new TaskError("invalid_session", "Session ID must be a nonempty string of at most 500 characters.");
}
__name(assertSessionId, "assertSessionId");
function validHost(runtime, profile) {
  return runtime === "dsh" ? validName(profile) : runtime === "agy" && (profile === void 0 || validName(profile));
}
__name(validHost, "validHost");
function bindingHost(runtime, profile) {
  if (!validHost(runtime, profile)) {
    throw new TaskError("invalid_settings", "Invalid binding runtime or profile. DSH requires a profile.");
  }
  return profile === void 0 ? { runtime } : { runtime, profile };
}
__name(bindingHost, "bindingHost");
function isLocal(host, row) {
  return row.runtime === host.runtime && row.profile === host.profile;
}
__name(isLocal, "isLocal");
function object(value) {
  return !!value && typeof value === "object" && !Array.isArray(value);
}
__name(object, "object");
function decodeBindings(value) {
  if (value === void 0) return {};
  const invalid2 = /* @__PURE__ */ __name(() => new TaskError("invalid_local_data", "Invalid main session bindings."), "invalid");
  if (!object(value)) throw invalid2();
  for (const [directory, rows] of Object.entries(value)) {
    if (!isAbsolute(directory) || !object(rows)) throw invalid2();
    const sessions = /* @__PURE__ */ new Set();
    for (const [key, row] of Object.entries(rows)) {
      if (!isValidTaskCode(key) || key !== taskCodeKey(key) || !object(row) || !validHost(row.runtime, row.profile) || !validName(row.sessionId) || Object.keys(row).some((k) => !["runtime", "profile", "sessionId"].includes(k))) throw invalid2();
      const session = JSON.stringify([row.runtime, row.profile, row.sessionId]);
      if (sessions.has(session)) throw invalid2();
      sessions.add(session);
    }
  }
  return value;
}
__name(decodeBindings, "decodeBindings");
function errno(error) {
  return error?.code;
}
__name(errno, "errno");
async function release(directory, marker) {
  if (marker) {
    try {
      await rmdir(join(directory, marker));
    } catch (error) {
      if (errno(error) !== "ENOENT") throw error;
    }
  }
  try {
    await rmdir(directory);
  } catch (error) {
    if (!["ENOENT", "ENOTEMPTY", "EEXIST"].includes(errno(error) ?? "")) throw error;
  }
}
__name(release, "release");
async function recover(lock) {
  let names;
  try {
    names = await readdir(lock);
  } catch (error) {
    if (errno(error) === "ENOENT") return;
    throw error;
  }
  if (!names.length) return release(lock);
  if (names.length !== 1 || !/^[1-9]\d{0,9}\.[a-f0-9]{16}$/.test(names[0])) {
    throw new TaskError("invalid_local_data", "Invalid main session lock.");
  }
  const [pid] = names[0].split(".");
  try {
    process.kill(Number(pid), 0);
  } catch (error) {
    if (errno(error) === "ESRCH") await release(lock, names[0]);
    else if (errno(error) !== "EPERM") throw error;
  }
}
__name(recover, "recover");
async function withBindingLock(directory, operation) {
  const lock = join(directory, "main-sessions.lock");
  const marker = `${process.pid}.${randomBytes(8).toString("hex")}`;
  let owned = join(directory, `.claim-${marker}`);
  await mkdir(join(owned, marker), { recursive: true, mode: 448 });
  try {
    const deadline = performance.now() + 15e3;
    for (; ; ) {
      try {
        await rename(owned, lock);
        owned = lock;
        break;
      } catch (error) {
        if (!["ENOTEMPTY", "EEXIST", "EPERM"].includes(errno(error) ?? "")) throw error;
        if (performance.now() >= deadline) throw new TaskError("binding_busy", "\u4E3B\u4F1A\u8BDD\u5173\u8054\u6B63\u5728\u66F4\u65B0\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002");
        await recover(lock);
        await delay(12 + Math.random() * 28);
      }
    }
    return await operation();
  } finally {
    await release(owned, marker);
  }
}
__name(withBindingLock, "withBindingLock");

// src/core/document.ts
import { createHash } from "node:crypto";
var changesFields = /* @__PURE__ */ new Set(["title", "code", "summary", "parent", "order", "archived", "body"]);
function hash(content) {
  return createHash("sha256").update(content).digest("hex");
}
__name(hash, "hash");
function invalid(message) {
  throw new TaskError("invalid_document", message);
}
__name(invalid, "invalid");
function validateTask(task) {
  if (typeof task.title !== "string" || !task.title.trim()) invalid("Title must be a nonempty string.");
  validateTaskCode(task.code);
  if (task.parent !== null) validateTaskCode(task.parent);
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

// src/core/files.ts
var defaults = { homeDirectory: "", homeWorkspaceId: null, tasksDirectory: "tasks" };
var INBOX_DIRECTORY = "inbox";
var DELETED_DIRECTORY = "deleted";
var ARCHIVED_DIRECTORY = "archived";
var TASK_META_FILE = ".task.json";
var TASK_README_FILE = "README.md";
var TASK_META_CONFLICT = /^\.task(?:\s*\(\d+\)|\s+\([^)]*conflict[^)]*\)|\.sync-conflict-[^/]+)\.json$/i;
var MAX_LOCAL = 4 * 1024 * 1024;
var MAX_DOCUMENT = 1024 * 1024;
var MAX_ATTACHMENT = 8 * 1024 * 1024;
var utf8 = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });
function machineBindingsDirectory() {
  return join2(homedir(), ".taskmd");
}
__name(machineBindingsDirectory, "machineBindingsDirectory");
var pending = Promise.resolve();
function serialized(operation) {
  const result = pending.then(operation, operation);
  pending = result.catch(() => {
  });
  return result;
}
__name(serialized, "serialized");
function fileErrorCode(error) {
  return error?.code;
}
__name(fileErrorCode, "fileErrorCode");
function within(root, target) {
  const suffix = relative(root, target);
  return suffix === "" || !isAbsolute2(suffix) && suffix !== ".." && !suffix.startsWith(`..${sep}`);
}
__name(within, "within");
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
  const reserved = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i.test(clipped) || !isTaskDirectoryName(clipped);
  return clipped && !reserved ? clipped : `_${clipped || "task"}`;
}
__name(cleanFolderBase, "cleanFolderBase");
function taskFolderName(title, code) {
  const base = cleanFolderBase(title);
  return code ? `${base}--${code}` : base;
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
    if (fileErrorCode(error) === "ENOENT") return false;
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
    return utf8.decode(await bytes(path, limit));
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
    if (fileErrorCode(error) === "ENOENT") return void 0;
    if (error instanceof SyntaxError) throw new TaskError("invalid_local_data", `Invalid JSON: ${path}`);
    throw error;
  }
}
__name(json, "json");
async function atomicWrite(path, content, beforeCommit) {
  const temp = join2(dirname(path), `.taskmd-${randomBytes2(10).toString("hex")}.tmp`);
  try {
    const file = await open(temp, "wx", 384);
    try {
      await file.writeFile(content, "utf8");
      await file.sync();
    } finally {
      await file.close();
    }
    await beforeCommit?.();
    await rename2(temp, path);
  } finally {
    await unlink(temp).catch((error) => {
      if (fileErrorCode(error) !== "ENOENT") throw error;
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
function serializeMeta({ code, order, archived, summary }) {
  return `${JSON.stringify({ code, order, archived, summary }, null, 2)}
`;
}
__name(serializeMeta, "serializeMeta");
function versionOf(path, parent, rawMeta, body) {
  return hash(JSON.stringify([path, parent, rawMeta, body]));
}
__name(versionOf, "versionOf");
function parseMeta(raw) {
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new TaskError("invalid_document", "Invalid .task.json metadata.");
  }
  if (!object2(data)) throw new TaskError("invalid_document", ".task.json must be a JSON object.");
  validateTaskCode(data.code);
  return {
    code: normalizeTaskCode(data.code),
    order: data.order ?? 0,
    archived: data.archived ?? false,
    ...data.summary !== void 0 ? { summary: data.summary } : {}
  };
}
__name(parseMeta, "parseMeta");
function isTaskDirectoryName(name) {
  return Boolean(name) && !name.startsWith(".") && name !== INBOX_DIRECTORY && name !== DELETED_DIRECTORY && name.toLowerCase() !== ARCHIVED_DIRECTORY;
}
__name(isTaskDirectoryName, "isTaskDirectoryName");
var TaskFiles = class {
  static {
    __name(this, "TaskFiles");
  }
  localDirectory;
  shared;
  pollIntervalMs;
  settings = { ...defaults };
  home = "";
  directory = "";
  listeners = /* @__PURE__ */ new Set();
  timer;
  fingerprint;
  polling = false;
  closed = false;
  constructor(options) {
    if (!options.localDirectory || !isAbsolute2(options.localDirectory)) throw new TaskError("invalid_settings", "Local directory must be absolute.");
    this.localDirectory = resolve(options.localDirectory);
    if (options.bindingsDirectory !== void 0 && options.runtime !== void 0) {
      if (!isAbsolute2(options.bindingsDirectory)) throw new TaskError("invalid_settings", "Bindings directory must be absolute.");
      const directory = resolve(options.bindingsDirectory);
      this.shared = { directory, path: join2(directory, "main-sessions.json"), host: bindingHost(options.runtime, options.profile) };
    }
    this.pollIntervalMs = Math.max(250, Math.round(options.pollIntervalMs ?? 2e3));
  }
  get isShared() {
    return Boolean(this.shared);
  }
  /** Only trusted host settings select a local file. Never accept a path from a task or client. */
  async promptTemplate(config = {}) {
    let path = config.mainSessionPromptFile?.trim();
    if (!path && config.mainSessionPrompt?.trim()) return config.mainSessionPrompt.trim();
    if (!path && this.shared) {
      const settings = await json(join2(this.shared.directory, "config.json"));
      if (object2(settings) && settings.mainSessionPromptFile != null) {
        if (typeof settings.mainSessionPromptFile !== "string") throw new TaskError("invalid_settings", "mainSessionPromptFile \u5FC5\u987B\u662F\u6587\u4EF6\u8DEF\u5F84\u3002");
        path = settings.mainSessionPromptFile.trim();
      }
    }
    if (!path) return "";
    if (path.startsWith("~/")) path = join2(homedir(), path.slice(2));
    if (!isAbsolute2(path)) throw new TaskError("invalid_settings", "mainSessionPromptFile \u8BF7\u4F7F\u7528\u7EDD\u5BF9\u8DEF\u5F84\u6216 ~/ \u5F00\u5934\u7684\u8DEF\u5F84\u3002");
    let template;
    try {
      template = (await text(await realpath(path), MAX_DOCUMENT)).trim().replace(/\r\n?/g, "\n");
    } catch (error) {
      const reason = error instanceof TaskError ? error.message : fileErrorCode(error);
      throw new TaskError("invalid_file", `\u65E0\u6CD5\u8BFB\u53D6\u4E3B\u4F1A\u8BDD\u6A21\u677F\uFF08${reason ?? "\u8BFB\u53D6\u5931\u8D25"}\uFF09
${path}`);
    }
    if (!template) throw new TaskError("invalid_file", `\u4E3B\u4F1A\u8BDD\u6A21\u677F\u4E3A\u7A7A
${path}`);
    return template;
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
    await mkdir2(this.localDirectory, { recursive: true, mode: 448 });
    this.settings = settingsOf(await json(join2(this.localDirectory, "settings.json")) ?? defaults);
    const paths = await this.paths(this.settings);
    this.home = paths.home;
    this.directory = paths.directory;
  }
  async paths(settings) {
    if (!settings.homeDirectory) return { home: "", directory: "" };
    const home = await realpath(settings.homeDirectory);
    if (!(await stat(home)).isDirectory()) throw new TaskError("invalid_settings", "Home must be a directory.");
    let directory = home;
    for (const part of settings.tasksDirectory.split("/").filter(Boolean)) {
      const candidate = join2(directory, part);
      try {
        await mkdir2(candidate);
      } catch (error) {
        if (fileErrorCode(error) !== "EEXIST") throw error;
      }
      directory = await realpath(candidate);
      if (!within(home, directory) || directory === home || !(await stat(directory)).isDirectory()) {
        throw new TaskError("path_outside_home", "Tasks directory must resolve within Home.");
      }
    }
    if (directory === home) throw new TaskError("invalid_settings", "Tasks directory must be below Home.");
    const local = await realpath(this.localDirectory);
    if (within(directory, local) || within(local, directory)) throw new TaskError("invalid_settings", "Tasks and local settings directories must be separate.");
    if (this.shared && this.shared.directory !== this.localDirectory) {
      await mkdir2(this.shared.directory, { recursive: true, mode: 448 });
      const shared = await realpath(this.shared.directory);
      if (within(directory, shared) || within(shared, directory)) throw new TaskError("invalid_settings", "Tasks and bindings directories must be separate.");
    }
    return { home, directory };
  }
  configured() {
    if (!this.directory) throw new TaskError("not_configured", "Choose a Home workspace first.");
  }
  async assertDirectory() {
    const paths = await this.paths(this.settings);
    if (paths.home !== this.home || paths.directory !== this.directory) throw new TaskError("path_changed", "Home or tasks directory changed during the operation.");
  }
  /** Descend only through actual task directories, never through materials or links. */
  async walkTaskDirs(dir, parent, visit) {
    let entries;
    try {
      entries = await readdir2(dir, { withFileTypes: true });
    } catch (error) {
      if (fileErrorCode(error) === "ENOENT") return;
      throw error;
    }
    for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
      if (!entry.isDirectory() || !isTaskDirectoryName(entry.name)) continue;
      const path = join2(dir, entry.name);
      const code = await visit(path, parent);
      if (code) await this.walkTaskDirs(path, code, visit);
    }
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
  async readOptionalReadme(dirPath) {
    try {
      return await text(join2(dirPath, TASK_README_FILE), MAX_DOCUMENT);
    } catch (error) {
      if (fileErrorCode(error) === "ENOENT") return "";
      throw error;
    }
  }
  async readFolderRecord(path, parent) {
    const rawMeta = await text(join2(path, TASK_META_FILE), MAX_LOCAL);
    const meta = parseMeta(rawMeta);
    const body = await this.readOptionalReadme(path);
    const task = { ...meta, title: basename(path), parent, body };
    validateTask(task);
    return { task, path, version: versionOf(path, parent, rawMeta, body) };
  }
  /** Keep conflicts in the internal index so no operation can pick a duplicate by accident. */
  async scan() {
    const state = { settings: { ...this.settings }, tasks: [], diagnostics: [] };
    if (!this.directory) return state;
    await this.assertDirectory();
    await this.walkTaskDirs(this.directory, null, async (path, parent) => {
      const conflict = await this.findMetaConflict(path);
      if (conflict) state.diagnostics.push({ path, message: `Cloud sync conflict copy ${conflict} exists; resolve it before editing ${TASK_META_FILE}.` });
      if (!await exists(join2(path, TASK_META_FILE))) return;
      try {
        const record = await this.readFolderRecord(path, parent);
        state.tasks.push(record);
        return record.task.code;
      } catch (error) {
        state.diagnostics.push({ path, message: `${TASK_META_FILE}: ${error.message}` });
      }
    });
    return state;
  }
  /** A duplicate code and its subtrees cannot be represented by a code-keyed UI. */
  async visibleState() {
    const state = await this.scan();
    const seen = /* @__PURE__ */ new Set();
    const duplicates = /* @__PURE__ */ new Set();
    for (const { task } of state.tasks) {
      const key = taskCodeKey(task.code);
      if (seen.has(key)) duplicates.add(key);
      seen.add(key);
    }
    if (duplicates.size) {
      const hidden = /* @__PURE__ */ new Set();
      state.tasks = state.tasks.filter(({ task, path }) => {
        if (duplicates.has(taskCodeKey(task.code))) {
          state.diagnostics.push({ path, message: `Duplicate task code ${task.code}.` });
        } else if (!hidden.has(dirname(path))) return true;
        hidden.add(path);
        return false;
      });
    }
    state.tasks.sort((a, b) => a.task.order - b.task.order || a.task.title.localeCompare(b.task.title) || a.task.code.localeCompare(b.task.code));
    return state;
  }
  async snapshotFingerprint() {
    const bindings = this.shared ? decodeBindings(await json(this.shared.path))[this.directory] : await this.bindingData();
    return hash(JSON.stringify([await this.scan(), bindings]));
  }
  state() {
    return serialized(async () => {
      await this.prepare();
      return this.visibleState();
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
      const state = await this.visibleState();
      this.notify();
      return state;
    });
  }
  async prepareLocal() {
    await mkdir2(this.localDirectory, { recursive: true, mode: 448 });
  }
  current(state, code, expectedVersion) {
    this.configured();
    let record;
    try {
      record = taskByCode(state.tasks, code);
    } catch (error) {
      if (error instanceof TaskError && error.code === "task_not_found") throw new TaskError("not_found", "Task does not exist.");
      throw error;
    }
    if (expectedVersion !== void 0 && expectedVersion !== record.version) {
      throw new TaskError("version_conflict", "Task changed. Reload and merge your draft before saving.", { latestVersion: record.version });
    }
    return record;
  }
  read(code) {
    return serialized(async () => {
      await this.prepare();
      return this.current(await this.scan(), code);
    });
  }
  async hasTask(code) {
    try {
      await this.read(code);
      return true;
    } catch (error) {
      if (error instanceof TaskError && ["not_found", "not_configured"].includes(error.code)) return false;
      throw error;
    }
  }
  async resolveCode(code) {
    return serialized(async () => {
      await this.prepare();
      return taskByCode((await this.scan()).tasks, code);
    });
  }
  /** Code allocation, renames and binding writes share a lock across DSH profiles. */
  mutate(operation) {
    return serialized(async () => {
      await this.prepare();
      this.configured();
      const store = this.shared;
      const result = store ? await withBindingLock(store.directory, async () => {
        const data = decodeBindings(await json(store.path));
        const rows = data[this.directory] ?? {};
        const before = JSON.stringify(rows);
        const result2 = await operation(rows);
        if (JSON.stringify(rows) !== before) {
          if (Object.keys(rows).length) data[this.directory] = rows;
          else delete data[this.directory];
          await writeJson(store.path, data);
          this.fingerprint = void 0;
        }
        return result2;
      }) : await operation();
      this.notify();
      return result;
    });
  }
  create(input) {
    return this.mutate(async (rows) => {
      if (!object2(input) || Object.keys(input).some((key) => !["title", "parent", "body", "summary", "code"].includes(key))) throw new TaskError("invalid_document", "Invalid create input.");
      if (input.code !== void 0 && typeof input.code !== "string") throw new TaskError("invalid_document", "Task code must be a string.");
      const state = await this.scan();
      const container = this.parentRecord(input.parent ?? null, state);
      const parent = container?.task.code ?? null;
      const siblings = state.tasks.filter((record) => record.task.parent === parent);
      const order = Math.max(-1, ...siblings.map((record) => record.task.order)) + 1;
      const body = input.body ?? "";
      const taskCode = allocateCodeForCreate(state.tasks.map((record) => record.task), parent, input.code);
      const task = {
        title: input.title,
        code: taskCode,
        ...input.summary !== void 0 ? { summary: input.summary } : {},
        parent,
        order,
        archived: false,
        body
      };
      validateTask(task);
      await this.assertDirectory();
      const dirPath = await this.createFolder(task.title, task.code, container?.path ?? this.directory);
      const rawMeta = serializeMeta(task);
      await atomicWrite(join2(dirPath, TASK_META_FILE), rawMeta);
      if (body.length > 0) {
        await atomicWrite(join2(dirPath, TASK_README_FILE), body);
      }
      const created = {
        task: { ...task, title: basename(dirPath) },
        version: versionOf(dirPath, parent, rawMeta, body),
        path: dirPath
      };
      if (rows) delete rows[taskCodeKey(taskCode)];
      return created;
    });
  }
  parentRecord(code, state) {
    if (code === null) return;
    try {
      return taskByCode(state.tasks, code);
    } catch (error) {
      if (error instanceof TaskError && error.code === "task_not_found") throw new TaskError("invalid_parent", `Parent ${code} does not exist.`);
      throw error;
    }
  }
  async createFolder(title, code, baseDir) {
    const candidates = [taskFolderName(title), taskFolderName(title, code)];
    for (const folder of candidates) {
      const dirPath = join2(baseDir, folder);
      try {
        await mkdir2(dirPath, { mode: 493 });
        return dirPath;
      } catch (error) {
        if (fileErrorCode(error) !== "EEXIST") throw error;
      }
    }
    throw new TaskError("filename_conflict", "Could not find a unique task folder name.");
  }
  async placeFolder(currentPath, title, code, baseDir) {
    if (within(currentPath, baseDir)) throw new TaskError("invalid_parent", "A task folder cannot move inside itself.");
    const candidates = [taskFolderName(title), taskFolderName(title, code)];
    for (const folder of candidates) {
      const target = join2(baseDir, folder);
      if (target === currentPath) return currentPath;
      try {
        await lstat(target);
        continue;
      } catch (error) {
        if (fileErrorCode(error) !== "ENOENT") throw error;
      }
      await rename2(currentPath, target);
      return target;
    }
    throw new TaskError("filename_conflict", "Could not find a unique task folder name.");
  }
  update(code, changes, expectedVersion) {
    return this.mutate(async (rows) => {
      validateChanges(changes);
      const state = await this.scan();
      const current = this.current(state, code, expectedVersion);
      const nextTask = { ...current.task, ...changes };
      validateTask(nextTask);
      nextTask.code = normalizeTaskCode(nextTask.code);
      assertUniqueExplicitCode(state.tasks.map((r) => r.task), nextTask.code, current.task.code);
      const container = this.parentRecord(nextTask.parent, state);
      nextTask.parent = container?.task.code ?? null;
      const baseDir = container?.path ?? this.directory;
      const rawMeta = serializeMeta(nextTask);
      const body = nextTask.body;
      const save = /* @__PURE__ */ __name(async (path) => {
        if (changes.body !== void 0) {
          const readmePath = join2(path, TASK_README_FILE);
          if (body.length === 0) {
            await unlink(readmePath).catch((error) => {
              if (fileErrorCode(error) !== "ENOENT") throw error;
            });
          } else {
            await atomicWrite(readmePath, body);
          }
        }
        await atomicWrite(join2(path, TASK_META_FILE), rawMeta);
      }, "save");
      let dirPath = current.path;
      if (changes.archived === true) {
        if (within(current.path, baseDir)) throw new TaskError("invalid_parent", "A task folder cannot move inside itself.");
        nextTask.parent = null;
        const name = changes.title === void 0 ? basename(current.path) : taskFolderName(nextTask.title);
        await this.releaseSubtree(state, current, rows, async () => {
          dirPath = await this.moveAside(current.path, ARCHIVED_DIRECTORY, name, nextTask.code);
          try {
            await save(dirPath);
          } catch (error) {
            if (!await exists(current.path)) await rename2(dirPath, current.path);
            throw error;
          }
        });
        return { task: { ...nextTask, title: basename(dirPath) }, path: dirPath, version: versionOf(dirPath, null, rawMeta, body) };
      }
      if (baseDir !== dirname(current.path) || nextTask.title !== current.task.title) {
        dirPath = await this.placeFolder(current.path, nextTask.title, nextTask.code, baseDir);
      }
      await save(dirPath);
      const updated = {
        task: { ...nextTask, title: basename(dirPath) },
        version: versionOf(dirPath, nextTask.parent, rawMeta, body),
        path: dirPath
      };
      if (rows) {
        const from = taskCodeKey(current.task.code);
        const to = taskCodeKey(nextTask.code);
        if (from !== to) {
          if (rows[from]) rows[to] = rows[from];
          else delete rows[to];
          delete rows[from];
        }
        if (nextTask.archived) delete rows[to];
      } else if (current.task.code !== nextTask.code) {
        const from = taskCodeKey(current.task.code);
        const data = await this.bindingData();
        const key = this.bindingKey();
        const items = data[key];
        if (items?.some((item) => taskCodeKey(item.taskId) === from)) {
          data[key] = items.map((item) => taskCodeKey(item.taskId) === from ? { ...item, taskId: nextTask.code } : item);
          await writeJson(join2(this.localDirectory, "bindings.json"), data);
        }
      }
      return updated;
    });
  }
  remove(code, expectedVersion) {
    return this.mutate(async (rows) => {
      const state = await this.scan();
      let root;
      try {
        root = this.current(state, code, expectedVersion);
      } catch (error) {
        if (!(error instanceof TaskError) || error.code !== "not_found" || state.diagnostics.length) throw error;
        if (rows) delete rows[taskCodeKey(code)];
        else await this.dropBindings(/* @__PURE__ */ new Set([code]));
        return [code];
      }
      return this.releaseSubtree(state, root, rows, async () => {
        await this.moveAside(root.path, DELETED_DIRECTORY, basename(root.path), root.task.code);
      });
    });
  }
  async releaseSubtree(state, root, rows, move) {
    if (state.diagnostics.length) throw new TaskError("invalid_structure", "Resolve task diagnostics before moving a subtree.", { diagnostics: state.diagnostics });
    const subtree = state.tasks.filter((record) => within(root.path, record.path));
    const doomed = new Set(subtree.map(({ task }) => task.code));
    const keys = new Set([...doomed].map(taskCodeKey));
    if (keys.size !== subtree.length || state.tasks.some((r) => !within(root.path, r.path) && keys.has(taskCodeKey(r.task.code)))) {
      throw new TaskError("duplicate_code", "Resolve duplicate task codes before moving a subtree.");
    }
    const commit = /* @__PURE__ */ __name(async () => {
      const latest = await this.readFolderRecord(root.path, root.task.parent);
      if (latest.version !== root.version) throw new TaskError("version_conflict", "Task changed during move.");
      await move();
    }, "commit");
    if (rows) {
      await commit();
      for (const key of keys) delete rows[key];
    } else await this.dropBindings(doomed, commit);
    return [...doomed];
  }
  async moveAside(path, directory, name, code) {
    const root = join2(this.directory, directory);
    await mkdir2(root, { recursive: true, mode: 448 });
    if (!(await lstat(root)).isDirectory()) throw new TaskError("invalid_structure", `${directory}/ must be a real directory.`);
    for (const candidate of [name, `${name}--${code}`, `${name}--${code}-${randomBytes2(2).toString("hex")}`]) {
      const target = join2(root, candidate);
      if (await exists(target)) continue;
      await rename2(path, target);
      return target;
    }
    throw new TaskError(directory === DELETED_DIRECTORY ? "trash_unavailable" : "archive_unavailable", `Could not find a free name under ${directory}/.`);
  }
  /** Stable partition key for local state tied to the current task directory. */
  homeKey() {
    return this.directory ? this.bindingKey() : "";
  }
  bindingKey() {
    return hash(this.directory);
  }
  /** Profile-local legacy storage. Shared hosts never open this file. */
  async bindingData() {
    const data = await json(join2(this.localDirectory, "bindings.json")) ?? {};
    if (!object2(data)) throw new TaskError("invalid_local_data", "Bindings must be a JSON object.");
    for (const [key, items] of Object.entries(data)) {
      if (!/^[a-f0-9]{64}$/.test(key) || !Array.isArray(items) || items.some((item) => !object2(item) || typeof item.taskId !== "string" || !isValidTaskCode(item.taskId) || typeof item.sessionId !== "string" || !item.sessionId.trim() || typeof item.createdAt !== "string" || item.lastOpenedAt !== void 0 && typeof item.lastOpenedAt !== "string")) {
        throw new TaskError("invalid_local_data", "Invalid session bindings.");
      }
    }
    return data;
  }
  mainSessions(code) {
    return serialized(async () => {
      await this.prepare();
      if (!this.shared || !this.directory) return [];
      if (code !== void 0) validateTaskCode(code);
      const rows = decodeBindings(await json(this.shared.path))[this.directory];
      if (!rows) return [];
      const result = [];
      const seen = /* @__PURE__ */ new Set();
      for (const { task } of (await this.scan()).tasks) {
        const key = taskCodeKey(task.code);
        if (code !== void 0 && key !== taskCodeKey(code)) continue;
        const row = rows[key];
        if (!row) continue;
        if (seen.has(key)) throw new TaskError("duplicate_code", `\u4EFB\u52A1\u4EE3\u53F7 ${key} \u91CD\u590D\u3002`);
        seen.add(key);
        if (!task.archived) result.push({ code: task.code, ...row, local: isLocal(this.shared.host, row) });
      }
      return result;
    });
  }
  async mainTaskCode(id) {
    assertSessionId(id);
    return (await this.mainSessions()).find((row) => row.local && row.sessionId === id)?.code;
  }
  bindMain(code, sessionId, canReplace) {
    return this.mutate(async (rows) => {
      if (!rows || !this.shared) throw new TaskError("invalid_settings", "Main session storage is unavailable.");
      assertSessionId(sessionId);
      const { task } = taskByCode((await this.scan()).tasks, code);
      if (task.archived) throw new TaskError("task_archived", "\u5DF2\u5F52\u6863\u4EFB\u52A1\u4E0D\u80FD\u5173\u8054\u4E3B\u4F1A\u8BDD\u3002");
      const key = taskCodeKey(code);
      const { host } = this.shared;
      const previous = rows[key];
      if (previous && canReplace && !canReplace({ code, ...previous, local: isLocal(host, previous) })) {
        throw new TaskError("access_denied", "\u6CA1\u6709\u6743\u9650\u66F4\u6362\u6B64\u4EFB\u52A1\u7684\u4E3B\u4F1A\u8BDD\u3002");
      }
      for (const [other, row] of Object.entries(rows)) {
        if (other !== key && isLocal(host, row) && row.sessionId === sessionId) delete rows[other];
      }
      rows[key] = { ...host, sessionId };
    });
  }
  unbindMain(code, sessionId) {
    return this.mutate(async (rows) => {
      if (!rows || !this.shared) throw new TaskError("invalid_settings", "Main session storage is unavailable.");
      validateTaskCode(code);
      assertSessionId(sessionId);
      const key = taskCodeKey(code);
      const row = rows[key];
      if (row?.sessionId === sessionId && isLocal(this.shared.host, row)) delete rows[key];
    });
  }
  // The independent AGY sidecar keeps its profile-local list.
  async dropBindings(tasks, commit) {
    const doomedKeys = new Set([...tasks].map(taskCodeKey));
    const data = await this.bindingData();
    const key = this.bindingKey();
    data[key] = (data[key] ?? []).filter((binding) => !doomedKeys.has(taskCodeKey(binding.taskId)));
    await commit?.();
    await writeJson(join2(this.localDirectory, "bindings.json"), data);
  }
  bindings(taskId) {
    return serialized(async () => {
      await this.prepare();
      if (!this.directory) return [];
      if (taskId !== void 0) validateTaskCode(taskId);
      const targetKey = taskId !== void 0 ? taskCodeKey(taskId) : void 0;
      return ((await this.bindingData())[this.bindingKey()] ?? []).filter(
        (item) => targetKey === void 0 || taskCodeKey(item.taskId) === targetKey
      );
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
      taskId = this.current(await this.scan(), taskId).task.code;
      assertSessionId(id);
      const data = await this.bindingData();
      const key = this.bindingKey();
      const items = data[key] ?? [];
      const previous = items.find((item) => item.sessionId === id);
      if (previous && taskCodeKey(previous.taskId) === taskCodeKey(taskId) && previous.taskId === taskId) return;
      data[key] = [...items.filter((item) => item.sessionId !== id), { taskId, sessionId: id, createdAt: (/* @__PURE__ */ new Date()).toISOString() }];
      await writeJson(join2(this.localDirectory, "bindings.json"), data);
      this.notify();
    });
  }
  unbind(taskId, id) {
    return serialized(async () => {
      await this.prepare();
      this.configured();
      validateTaskCode(taskId);
      assertSessionId(id);
      const targetKey = taskCodeKey(taskId);
      const data = await this.bindingData();
      const key = this.bindingKey();
      data[key] = (data[key] ?? []).filter((item) => taskCodeKey(item.taskId) !== targetKey || item.sessionId !== id);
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
  attachment(code, href) {
    return serialized(async () => {
      await this.prepare();
      const task = this.current(await this.scan(), code);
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
        content = utf8.decode(data);
      } catch {
        throw new TaskError("invalid_encoding", "Text attachment must contain UTF-8.");
      }
      return { path, mime, content };
    });
  }
};

// src/dsh/main-session-prompt.ts
var DEFAULT_MAIN_SESSION_PROMPT = `\u4F60\u662F\u4EFB\u52A1\u300C{{code}} \xB7 {{title}}\u300D\u7684\u4E3B\u4F1A\u8BDD\uFF0C\u8D1F\u8D23\u534F\u8C03\u63A8\u8FDB\u548C\u9A8C\u6536\u3002
\u4EFB\u52A1\u76EE\u5F55\uFF1A{{path}}

\u5148\u8BFB\u4EFB\u52A1\u6750\u6599\uFF0C\u4E0E\u6211\u660E\u786E\u76EE\u6807\uFF0C\u72EC\u7ACB\u5224\u65AD\u5E76\u63D0\u51FA\u5EFA\u8BAE\uFF0C\u91CD\u8981\u53D6\u820D\u4EA4\u7ED9\u6211\u3002
\u5728\u6388\u6743\u5185\u4E3B\u52A8\u59D4\u6D3E\u8C03\u7814\u3001\u5B9E\u73B0\u548C\u9A8C\u8BC1\uFF0C\u7B80\u5355\u5DE5\u4F5C\u81EA\u884C\u5B8C\u6210\u3002\u8DDF\u8FDB\u8FDB\u5C55\uFF0C\u6838\u5B9E\u8BC1\u636E\uFF0C\u5BF9\u7ED3\u679C\u8D1F\u8D23\u3002
\u65B0\u4EFB\u52A1\u8865\u9F50\u6458\u8981\u548C\u6B63\u6587\uFF0C\u540E\u7EED\u8BB0\u5F55\u5173\u952E\u51B3\u7B56\u3001\u6210\u679C\u548C\u672A\u51B3\u95EE\u9898\uFF0C\u65B9\u4FBF\u4EA4\u63A5\u3002`;
function mainSessionPrompt({ task, path }, template) {
  if (!task.code) throw new Error("\u8BF7\u5148\u5728\u4EFB\u52A1\u8BBE\u7F6E\u4E2D\u586B\u5199\u4EE3\u53F7\uFF0C\u518D\u5173\u8054\u4E3B\u4F1A\u8BDD\u3002");
  const fields = { code: task.code, title: task.title, path };
  return (template?.trim() || DEFAULT_MAIN_SESSION_PROMPT).replace(
    /\{\{(code|title|path)\}\}/g,
    (_, key) => fields[key]
  );
}
__name(mainSessionPrompt, "mainSessionPrompt");

// src/agy/cdp-composer.ts
import { existsSync as existsSync2, readFileSync as readFileSync2 } from "node:fs";
import { homedir as homedir2 } from "node:os";
import { join as join4 } from "node:path";

// src/ui/main-session.ts
function bindingHost2(binding) {
  if (binding.runtime === "agy") return "AGY";
  return binding.profile ? `DSH \xB7 ${binding.profile}` : "DSH";
}
__name(bindingHost2, "bindingHost");

// src/ui/shared.ts
var import_react = __toESM(require_react(), 1);
var compareTasks = /* @__PURE__ */ __name((a, b) => a.order - b.order || a.code.localeCompare(b.code), "compareTasks");

// src/ui/outline-model.ts
function outlineRows(records, collapsed = /* @__PURE__ */ new Set(), showArchived = false, query = "", options = {}) {
  const tasks = records.map((record) => record.task);
  const byCode = new Map(tasks.map((task) => [task.code, task]));
  const visible = tasks.filter((task) => {
    const seen = /* @__PURE__ */ new Set();
    let cursor = task;
    while (cursor && !seen.has(cursor.code)) {
      if (!showArchived && cursor.archived) return false;
      seen.add(cursor.code);
      cursor = cursor.parent ? byCode.get(cursor.parent) : void 0;
    }
    return true;
  });
  const matching = /* @__PURE__ */ new Set();
  const needle = query.trim().toLocaleLowerCase();
  const matches = options.matcher ?? ((task, code) => `${code} ${task.title}`.toLocaleLowerCase().includes(needle));
  for (const task of visible) if (matches(task, task.code)) {
    let cursor = task;
    while (cursor && !matching.has(cursor.code)) {
      matching.add(cursor.code);
      cursor = cursor.parent ? byCode.get(cursor.parent) : void 0;
    }
  }
  const children = /* @__PURE__ */ new Map();
  for (const task of visible) if (matching.has(task.code)) {
    const parent = task.parent && byCode.has(task.parent) ? task.parent : null;
    children.set(parent, [...children.get(parent) ?? [], task]);
  }
  const rows = [];
  const visited = /* @__PURE__ */ new Set();
  const visit = /* @__PURE__ */ __name((parent, depth) => {
    for (const task of (children.get(parent) ?? []).sort(compareTasks)) {
      if (visited.has(task.code)) continue;
      visited.add(task.code);
      rows.push({ task, code: task.code, depth, hasChildren: !!children.get(task.code)?.length });
      if (query || !collapsed.has(task.code)) visit(task.code, depth + 1);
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
  var cachedState = { tasks: [], taskCodes: {}, taskTitles: {}, taskOwners: {}, bindings: [], sessionTitles: {} };
  var cachedPrefs = { autoOpenSidePanel: false };
  var autoOpenedCids = new Set();
  var draftAutoOpened = false;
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

  function isDraftConversationView() {
    return !currentConversationId() && Boolean(findComposerInput() || document.querySelector(TRIGGER_SELECTOR));
  }

  function maybeAutoOpenSidePanel() {
    if (disposed || document.hidden) return;
    var cid = currentConversationId();
    if (cid) draftAutoOpened = false;
    if (!cachedPrefs.autoOpenSidePanel) return;
    if (cid) {
      if (autoOpenedCids.has(cid)) return;
    } else {
      if (draftAutoOpened || !isDraftConversationView()) return;
    }
    var toggleBtn = document.querySelector('button[data-testid="toggle-aux-sidebar"]');
    if (!toggleBtn) return;
    if (cid) autoOpenedCids.add(cid);
    else draftAutoOpened = true;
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
  var previousPrompts = new WeakMap();
  async function insertMainPrompt(input, text, path) {
    var current = readComposerText(input).trim();
    var block = '\\n' + current + '\\n';
    if (block.includes('\\n' + text + '\\n')) return { inserted: true, matched: true, alreadyPresent: true };
    var old = previousPrompts.get(input);
    if ((old && (block.includes('\\n' + old.text + '\\n') || (old.path && current.includes(old.path)))) ||
        (path && text.includes(path) && current.includes(path)) || /^\u4F60\u662F\u4EFB\u52A1\u300C.+\u300D\u7684(?:\u4E3B\u4F1A\u8BDD|\u957F\u671F\u8D1F\u8D23\u4EBA)/m.test(current)) {
      return { inserted: false, matched: true, reason: 'conflict' };
    }
    var inserted = await insertTextIntoComposer(input, current ? '\\n\\n' + text : text, text);
    if (inserted) previousPrompts.set(input, { text: text, path: path });
    return { inserted: inserted, matched: true };
  }
  window.__taskmdInsertText = async function (text, expectedCid, requireFocus, promptPath) {
    if (disposed || typeof text !== 'string' || !text.trim()) {
      return { inserted: false, matched: false, reason: 'invalid_text' };
    }
    var targetCid = typeof expectedCid === 'string' ? expectedCid.trim() : '';
    var anchor = null;
    if (targetCid) {
      var panes = document.querySelectorAll('[data-cascade-id]');
      for (var i = 0; i < panes.length; i++) {
        var cid = (panes[i].getAttribute('data-cascade-id') || '').trim();
        if (cid === targetCid && visibleEl(panes[i])) {
          anchor = panes[i];
          break;
        }
      }
      if (!anchor && currentConversationId() !== targetCid) {
        return { inserted: false, matched: false, reason: 'conversation_mismatch' };
      }
    } else if (requireFocus && !document.hasFocus()) {
      return { inserted: false, matched: false, reason: 'not_focused' };
    }
    var input = findComposerInput(anchor);
    if (!input) {
      return { inserted: false, matched: true, reason: 'no_composer' };
    }
    if (promptPath) return insertMainPrompt(input, text, promptPath);
    var current = readComposerText(input);
    if (current.indexOf(text) !== -1) {
      placeCaretAtEnd(input);
      return { inserted: true, matched: true, alreadyPresent: true };
    }
    var prefix = current.length > 0 && !/\\s$/.test(current) ? ' ' : '';
    var inserted = await insertTextIntoComposer(input, prefix + text + ' ', text);
    return inserted
      ? { inserted: true, matched: true }
      : { inserted: false, matched: true, reason: 'insert_failed' };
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
    var root = card || (anchor && typeof anchor.querySelectorAll === 'function' ? anchor : document);
    var candidates = root.querySelectorAll('[contenteditable="true"], [contenteditable=""], [role="textbox"][contenteditable], textarea');
    for (var i = 0; i < candidates.length; i++) {
      var el = candidates[i];
      if (el.closest && el.closest('.taskmd-cp-menu')) continue;
      if (!visibleEl(el)) continue;
      if (el.disabled || el.readOnly) continue;
      return el;
    }
    if (root !== document) {
      return findComposerInput(null);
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

  function autoFillPrompt(anchor, taskId, expectCid) {
    var mySeq = ++latestFillSeq;
    var original = findComposerInput(anchor);
    var draft = original && readComposerText(original);
    fillQueue = fillQueue.then(async function () {
      try {
        if (disposed || mySeq !== latestFillSeq) return;
        var res = await callBridge('getPrompt', { taskId: taskId, sessionId: expectCid });
        if (disposed || mySeq !== latestFillSeq) return;
        if (!res || typeof res.prompt !== 'string' || !res.prompt) throw new Error('\u6A21\u677F\u4E3A\u7A7A\u3002');
        var liveCid = currentConversationId(anchor);
        if (expectCid) {
          if (liveCid !== expectCid) return;
        } else if (liveCid || getPendingTaskId() !== taskId) {
          return;
        }
        var input = findComposerInput(anchor);
        if (!input || input !== original || readComposerText(input) !== draft) throw new Error('\u8F93\u5165\u6846\u5DF2\u53D8\u5316\u3002');
        var result = await insertMainPrompt(input, res.prompt, res.marker);
        if (!result.inserted) throw new Error(result.reason === 'conflict' ? '\u8BF7\u5148\u6574\u7406\u8349\u7A3F\u4E2D\u7684\u65E7\u6A21\u677F\u3002' : '\u8F93\u5165\u6846\u6682\u4E0D\u53EF\u7528\u3002');
      } catch (err) {
        if (!disposed && mySeq === latestFillSeq && (currentConversationId(anchor) || '') === expectCid && (expectCid || getPendingTaskId() === taskId)) {
          renderMenu(anchor, '\u672A\u586B\u5165\u4E3B\u4F1A\u8BDD Prompt\u3002' + err.message + ' \u8BF7\u68C0\u67E5\u540E\u91CD\u65B0\u586B\u5165\u3002', taskId);
        }
      }
    });
    return fillQueue;
  }

  function renderMenu(anchor, error, retryTaskId) {
    closeMenu();
    var cid = currentConversationId(anchor);
    var active = retryTaskId ? { id: retryTaskId } : activeTaskForCurrentView(cid);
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
    if (error) {
      var notice = document.createElement('div');
      notice.setAttribute('role', 'alert');
      notice.style.cssText = 'padding:4px;font-size:12px;overflow-wrap:anywhere;overflow:auto';
      notice.textContent = error;
      menu.appendChild(notice);
    }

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
            if (res && res.task && res.task.id) {
              if (!cid) {
                setPendingTaskId(res.task.id);
                updateAllPills();
              }
              void autoFillPrompt(anchor, res.task.id, cid || '');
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
        var owner = cachedState.taskOwners && cachedState.taskOwners[task.id];
        if (task.path || owner) {
          var tipParts = [];
          if (owner && !selected) tipParts.push('\u5F53\u524D\u4E3B\u4F1A\u8BDD\uFF1A' + owner + '\uFF08\u70B9\u51FB\u8986\u76D6\uFF09');
          else if (cid && active && !selected) tipParts.push('\u70B9\u51FB\u6539\u7ED1\u5230\u6B64\u4EFB\u52A1');
          if (task.path) tipParts.push(task.path);
          btn.title = tipParts.join('\\n');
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
            try { await callBridge('bind', { taskId: task.id, sessionId: cid }); }
            catch (err) { renderMenu(anchor, '\u5173\u8054\u5931\u8D25\u3002' + err.message); return; }
            if (!selected) void autoFillPrompt(anchor, task.id, cid);
            await refreshState();
          } else {
            setPendingTaskId(task.id);
            updateAllPills();
            void autoFillPrompt(anchor, task.id, '');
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
      var fillBtn = document.createElement('button');
      fillBtn.type = 'button';
      fillBtn.className = 'taskmd-cp-item';
      fillBtn.textContent = '\u586B\u5165\u4E3B\u4F1A\u8BDD Prompt';
      fillBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        closeMenu();
        void autoFillPrompt(anchor, active.id, cid || '');
      });
      clearWrap.appendChild(fillBtn);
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
    if (!error) setTimeout(function () { search.focus(); }, 0);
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
  const userDataDir = env.ANTIGRAVITY_USER_DATA_DIR || (process.platform === "darwin" ? join4(homedir2(), "Library", "Application Support", "Antigravity") : process.platform === "win32" ? join4(env.APPDATA || join4(homedir2(), "AppData", "Roaming"), "Antigravity") : join4(env.XDG_CONFIG_HOME || join4(homedir2(), ".config"), "Antigravity"));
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
    const [state, rawBindings] = await Promise.all([
      files.state(),
      files.isShared ? files.mainSessions().then((rows) => rows.map(({ code, ...session }) => ({ taskId: code, ...session }))) : files.bindings()
    ]);
    const localBindings = rawBindings.filter((item) => item.local !== false);
    const taskOwners = {};
    for (const item of rawBindings) {
      if (item.runtime) taskOwners[item.taskId] = bindingHost2(item);
    }
    const byCode = new Map(state.tasks.map((item) => [item.task.code, item]));
    const resolvedCodes = resolveTaskCodes(state.tasks.map((item) => item.task));
    const taskCodes = {};
    const taskTitles = {};
    for (const record of state.tasks) {
      const code = resolvedCodes.get(record.task.code) ?? record.task.code;
      taskCodes[record.task.code] = code;
      taskTitles[record.task.code] = record.task.title;
    }
    const sessionTitles = {};
    if (ls && localBindings.length > 0) {
      const boundIds = new Set(localBindings.map((item) => item.sessionId));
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
        id: row.task.code,
        title: row.task.title,
        code: row.code,
        depth: row.depth,
        path: byCode.get(row.task.code)?.path ?? ""
      })),
      taskCodes,
      taskTitles,
      taskOwners,
      bindings: localBindings.map((item) => ({ taskId: item.taskId, sessionId: item.sessionId })),
      sessionTitles
    };
  }
  if (action === "getPrompt") {
    const taskId = typeof payload.taskId === "string" ? payload.taskId.trim() : "";
    if (!taskId) throw new Error("taskId is required");
    const record = await files.read(taskId);
    const prompt = mainSessionPrompt(record, await files.promptTemplate());
    const sessionId = typeof payload.sessionId === "string" ? payload.sessionId.trim() : "";
    if (sessionId && files.isShared && await files.mainTaskCode(sessionId) !== record.task.code) {
      throw new Error("\u4E3B\u4F1A\u8BDD\u5173\u8054\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u6253\u5F00\u4EFB\u52A1\u83DC\u5355\u3002");
    }
    return {
      taskId: record.task.code,
      prompt,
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
    const code = typeof payload.code === "string" ? payload.code.trim() : "";
    const sessionId = typeof payload.sessionId === "string" ? payload.sessionId.trim() : "";
    if (!title) throw new Error("title is required");
    const record = await files.create({ title, ...code ? { code } : {} });
    if (sessionId) {
      if (files.isShared) await files.bindMain(record.task.code, sessionId);
      else await files.bind(record.task.code, sessionId);
    }
    onMutated?.();
    return {
      task: { id: record.task.code, title: record.task.title, code: record.task.code, path: record.path }
    };
  }
  if (action === "autoBind") {
    const taskId = typeof payload.taskId === "string" ? payload.taskId.trim() : "";
    const sessionId = typeof payload.sessionId === "string" ? payload.sessionId.trim() : "";
    const armedAt = typeof payload.armedAt === "number" && Number.isFinite(payload.armedAt) ? payload.armedAt : void 0;
    if (!taskId || !sessionId) throw new Error("taskId and sessionId are required");
    const existing = files.isShared ? await files.mainTaskCode(sessionId) : await files.taskForSession(sessionId);
    if (existing) {
      const same = taskCodeKey(existing) === taskCodeKey(taskId);
      return { bound: same, skipped: same ? void 0 : "already_bound" };
    }
    if (ls && armedAt !== void 0) {
      const conv = await ls.getConversation(sessionId).catch(() => void 0);
      if (conv?.createdAt !== void 0 && conv.createdAt < armedAt - 1e4) {
        return { bound: false, skipped: "existing_session" };
      }
    }
    if (files.isShared) await files.bindMain(taskId, sessionId);
    else await files.bind(taskId, sessionId);
    onMutated?.();
    return { bound: true };
  }
  if (action === "bind") {
    const taskId = typeof payload.taskId === "string" ? payload.taskId.trim() : "";
    const sessionId = typeof payload.sessionId === "string" ? payload.sessionId.trim() : "";
    if (!taskId || !sessionId) throw new Error("taskId and sessionId are required");
    if (files.isShared) await files.bindMain(taskId, sessionId);
    else await files.bind(taskId, sessionId);
    onMutated?.();
    return { bound: true };
  }
  if (action === "unbind") {
    const taskId = typeof payload.taskId === "string" ? payload.taskId.trim() : "";
    const sessionId = typeof payload.sessionId === "string" ? payload.sessionId.trim() : "";
    if (!taskId || !sessionId) throw new Error("taskId and sessionId are required");
    if (files.isShared) await files.unbindMain(taskId, sessionId);
    else await files.unbind(taskId, sessionId);
    onMutated?.();
    return { unbound: true };
  }
  throw new Error(`Unknown bridge action: ${action}`);
}
__name(handleBridgeRequest, "handleBridgeRequest");
function startCdpComposerBridge(options) {
  const { files, ls, onMutated, portFile, getPrefs, registerPrefsNotifier, registerComposerInserter } = options;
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
  const evalInsert = /* @__PURE__ */ __name(async (client, text2, conversationId, requireFocus, promptPath) => {
    const expression = `typeof window.__taskmdInsertText === "function" ? window.__taskmdInsertText(${JSON.stringify(text2)}, ${JSON.stringify(conversationId)}, ${requireFocus}, ${JSON.stringify(promptPath)}) : { inserted: false, matched: false, reason: "bridge_unavailable" }`;
    try {
      const response = await client.send("Runtime.evaluate", {
        expression,
        awaitPromise: true,
        returnByValue: true
      });
      const value = response?.result?.value;
      if (value && typeof value === "object") {
        const obj = value;
        return {
          inserted: Boolean(obj.inserted),
          matched: Boolean(obj.matched),
          ...obj.alreadyPresent ? { alreadyPresent: true } : {},
          ...typeof obj.reason === "string" ? { reason: obj.reason } : {}
        };
      }
      return { inserted: false, matched: false, reason: "invalid_response" };
    } catch {
      return { inserted: false, matched: false, reason: "evaluate_failed" };
    }
  }, "evalInsert");
  registerComposerInserter?.(async (text2, insertOpts) => {
    if (!connected.size) await scan();
    if (!connected.size) return { inserted: false, reason: "no_cdp_target" };
    const clients = [...connected.values()];
    const cid = insertOpts?.conversationId?.trim() || "";
    if (cid) {
      for (const client of clients) {
        const res = await evalInsert(client, text2, cid, false, insertOpts?.promptPath);
        if (res.matched) {
          return {
            inserted: res.inserted,
            ...res.alreadyPresent ? { alreadyPresent: true } : {},
            ...res.reason ? { reason: res.reason } : {}
          };
        }
      }
    }
    if (insertOpts?.promptPath) return { inserted: false, reason: "conversation_mismatch" };
    for (const client of clients) {
      const res = await evalInsert(client, text2, "", true);
      if (res.matched) {
        return {
          inserted: res.inserted,
          ...res.alreadyPresent ? { alreadyPresent: true } : {},
          ...res.reason ? { reason: res.reason } : {}
        };
      }
    }
    if (clients.length === 1) {
      const res = await evalInsert(clients[0], text2, "", false);
      return {
        inserted: res.inserted,
        ...res.alreadyPresent ? { alreadyPresent: true } : {},
        ...res.reason ? { reason: res.reason } : {}
      };
    }
    return { inserted: false, reason: "ambiguous_window" };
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

// src/agy/dsh-control.ts
import { execFile } from "node:child_process";
import { existsSync as existsSync3, readdirSync } from "node:fs";
import { request } from "node:http";
import { homedir as homedir3 } from "node:os";
import { join as join5 } from "node:path";

// src/agy/dsh-ref.ts
function dshSessionKey(profile, sessionId) {
  return `dsh:${profile}:${sessionId}`;
}
__name(dshSessionKey, "dshSessionKey");
function normalizeDshPendingKind(raw) {
  if (!raw) return void 0;
  const normalized = raw.trim().toLowerCase().replaceAll("_", "-");
  if (!normalized) return void 0;
  if (normalized === "approval" || normalized.includes("approv")) return "approval";
  if (normalized === "plan-review" || normalized.includes("plan")) return "plan-review";
  return "question";
}
__name(normalizeDshPendingKind, "normalizeDshPendingKind");
function isToolResultLine(text2) {
  return text2 === "ok" || text2 === "error" || text2.startsWith("ok ") || text2.startsWith("error ");
}
__name(isToolResultLine, "isToolResultLine");
function cleanString(value) {
  return typeof value === "string" && value.trim() ? value.trim() : void 0;
}
__name(cleanString, "cleanString");
function buildDshSessionRecap(profile, sessionId, raw, requestedTurns) {
  const safeRequested = Math.max(1, Math.min(20, Math.floor(requestedTurns) || 3));
  const rawRecords = Array.isArray(raw.records) ? raw.records : [];
  const drafts = [];
  let current;
  const ensureTurn = /* @__PURE__ */ __name((seq) => {
    if (!current) {
      current = { assistantParts: [], toolCallCount: 0, toolResultCount: 0, lastSeq: seq };
      drafts.push(current);
    }
    return current;
  }, "ensureTurn");
  for (const record of rawRecords) {
    if (!record || typeof record !== "object") continue;
    const seq = typeof record.seq === "number" && Number.isFinite(record.seq) ? record.seq : 0;
    const role = typeof record.role === "string" ? record.role : "";
    const text2 = typeof record.text === "string" ? record.text.trim() : "";
    if (role === "user") {
      if (!text2) continue;
      current = {
        userText: text2,
        assistantParts: [],
        toolCallCount: 0,
        toolResultCount: 0,
        lastSeq: seq
      };
      drafts.push(current);
      continue;
    }
    if (role === "assistant") {
      if (!text2) continue;
      const turn = ensureTurn(seq);
      turn.assistantParts.push(text2);
      turn.lastSeq = Math.max(turn.lastSeq, seq);
      continue;
    }
    if (role === "tool") {
      const turn = ensureTurn(seq);
      if (isToolResultLine(text2)) turn.toolResultCount += 1;
      else turn.toolCallCount += 1;
      turn.lastSeq = Math.max(turn.lastSeq, seq);
    }
  }
  const nonEmptyTurns = drafts.map((draft) => ({
    ...draft.userText ? { userText: draft.userText } : {},
    assistantText: draft.assistantParts.join("\n\n"),
    toolCount: Math.max(draft.toolCallCount, draft.toolResultCount),
    lastSeq: draft.lastSeq
  })).filter((turn) => Boolean(turn.assistantText || turn.userText));
  const hasMore = nonEmptyTurns.length > safeRequested;
  const turns = hasMore ? nonEmptyTurns.slice(-safeRequested) : nonEmptyTurns;
  const touchedFiles = Array.isArray(raw.touchedFiles) ? [...new Set(raw.touchedFiles.filter((item) => typeof item === "string" && Boolean(item.trim())).map((item) => item.trim()))] : [];
  const lastSeq = typeof raw.lastSeq === "number" && Number.isFinite(raw.lastSeq) ? raw.lastSeq : void 0;
  const taskId = cleanString(raw.taskCode) ?? cleanString(raw.taskId);
  return {
    profile: cleanString(raw.profile) ?? profile,
    sessionId: cleanString(raw.sessionId) ?? sessionId,
    ...cleanString(raw.title) ? { title: cleanString(raw.title) } : {},
    ...taskId ? { taskId } : {},
    ...cleanString(raw.cwd) ? { cwd: cleanString(raw.cwd) } : {},
    ...cleanString(raw.model) ? { model: cleanString(raw.model) } : {},
    ...cleanString(raw.reasoningEffort) ? { reasoningEffort: cleanString(raw.reasoningEffort) } : {},
    ...lastSeq !== void 0 ? { lastSeq } : {},
    touchedFiles,
    turns,
    requestedTurns: safeRequested,
    hasMore
  };
}
__name(buildDshSessionRecap, "buildDshSessionRecap");

// src/agy/dsh-control.ts
var PREFERRED_PROFILE_ORDER = ["web", "desktop"];
function compareProfiles(a, b) {
  const ia = PREFERRED_PROFILE_ORDER.indexOf(a);
  const ib = PREFERRED_PROFILE_ORDER.indexOf(b);
  if (ia !== -1 || ib !== -1) {
    if (ia === -1) return 1;
    if (ib === -1) return -1;
    return ia - ib;
  }
  return a.localeCompare(b);
}
__name(compareProfiles, "compareProfiles");
function discoverDshSockets(options) {
  const env = options?.env ?? process.env;
  const root = options?.dshHome ?? (env.DSH_HOME || join5(homedir3(), ".dsh"));
  const profilesDir = join5(root, "profiles");
  const seen = /* @__PURE__ */ new Map();
  const envProfile = env.DSH_PROFILE?.trim();
  const envProfileDir = env.DSH_PROFILE_DIR?.trim();
  if (envProfile && envProfileDir) {
    const socketPath = join5(envProfileDir, "data", "taskmd", "control.sock");
    if (existsSync3(socketPath)) {
      seen.set(envProfile, socketPath);
    }
  }
  try {
    const entries = readdirSync(profilesDir, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isDirectory() || entry.name.startsWith(".")) continue;
      if (seen.has(entry.name)) continue;
      const socketPath = join5(profilesDir, entry.name, "data", "taskmd", "control.sock");
      if (existsSync3(socketPath)) {
        seen.set(entry.name, socketPath);
      }
    }
  } catch {
  }
  return [...seen.entries()].sort(([a], [b]) => compareProfiles(a, b)).map(([profile, socketPath]) => ({ profile, socketPath }));
}
__name(discoverDshSockets, "discoverDshSockets");
function requestUnixJson(socketPath, path, timeoutMs = 1800) {
  return new Promise((resolve2, reject) => {
    const req = request({ socketPath, path, method: "GET" }, (res) => {
      const chunks = [];
      res.on("data", (chunk) => chunks.push(chunk));
      res.on("end", () => {
        const raw = Buffer.concat(chunks).toString("utf8");
        let parsed;
        try {
          parsed = raw ? JSON.parse(raw) : {};
        } catch {
          reject(new Error(`Invalid JSON from DSH control socket (${res.statusCode ?? 0})`));
          return;
        }
        const status = res.statusCode ?? 0;
        if (status >= 200 && status < 300) {
          resolve2(parsed);
          return;
        }
        const err = parsed?.error?.message;
        reject(new Error(err || `DSH control socket HTTP ${status}`));
      });
    });
    req.setTimeout(timeoutMs, () => {
      req.destroy(new Error("DSH control socket request timed out."));
    });
    req.on("error", reject);
    req.end();
  });
}
__name(requestUnixJson, "requestUnixJson");
function mapRawDshSession(profile, raw) {
  if (raw.archived === true) return void 0;
  const sessionId = typeof raw.sessionId === "string" ? raw.sessionId.trim() : "";
  if (!sessionId) return void 0;
  const state = typeof raw.state === "string" ? raw.state.trim() : "idle";
  const rawInteraction = raw.interaction && typeof raw.interaction === "object" ? raw.interaction : void 0;
  const pendingKindRaw = typeof raw.pendingKind === "string" && raw.pendingKind.trim() ? raw.pendingKind.trim() : typeof rawInteraction?.kind === "string" && rawInteraction.kind.trim() ? rawInteraction.kind.trim() : void 0;
  const pending2 = normalizeDshPendingKind(
    pendingKindRaw || (state.startsWith("needs_") ? state.slice("needs_".length) : void 0)
  );
  const summary = typeof rawInteraction?.summary === "string" && rawInteraction.summary.trim() ? rawInteraction.summary.trim() : void 0;
  const interaction = pendingKindRaw || summary ? { kind: pendingKindRaw ?? pending2 ?? "question", summary: summary ?? "" } : void 0;
  const updatedAt = typeof raw.updatedAt === "number" && Number.isFinite(raw.updatedAt) ? raw.updatedAt : void 0;
  const title = typeof raw.title === "string" && raw.title.trim() ? raw.title.trim() : void 0;
  const taskId = typeof raw.taskCode === "string" && raw.taskCode.trim() ? raw.taskCode.trim() : typeof raw.taskId === "string" && raw.taskId.trim() ? raw.taskId.trim() : void 0;
  const cwd = typeof raw.cwd === "string" && raw.cwd.trim() ? raw.cwd.trim() : void 0;
  const model = typeof raw.model === "string" && raw.model.trim() ? raw.model.trim() : void 0;
  const reasoningEffort = typeof raw.reasoningEffort === "string" && raw.reasoningEffort.trim() ? raw.reasoningEffort.trim() : void 0;
  return {
    key: dshSessionKey(profile, sessionId),
    profile,
    sessionId,
    ...taskId ? { taskId } : {},
    ...title ? { title } : {},
    ...cwd ? { cwd } : {},
    ...model ? { model } : {},
    ...reasoningEffort ? { reasoningEffort } : {},
    ...updatedAt !== void 0 ? { updatedAt } : {},
    live: Boolean(raw.live),
    running: state === "running",
    ...raw.blank === true ? { blank: true } : {},
    ...pending2 ? { pending: pending2 } : {},
    ...pendingKindRaw ? { pendingKind: pendingKindRaw } : {},
    ...interaction ? { interaction } : {},
    state
  };
}
__name(mapRawDshSession, "mapRawDshSession");
function findDesktopAppPath() {
  if (process.platform !== "darwin") return void 0;
  const candidates = [
    "/Applications/DeepSeek Harness.app",
    join5(homedir3(), "Applications", "DeepSeek Harness.app")
  ];
  return candidates.find((candidate) => existsSync3(candidate));
}
__name(findDesktopAppPath, "findDesktopAppPath");
async function openDshApplication(profile, _sessionId) {
  if (profile === "desktop" && process.platform === "darwin") {
    const appPath = findDesktopAppPath();
    if (appPath) {
      try {
        await new Promise((resolve2, reject) => {
          execFile("open", ["-a", appPath], { timeout: 3e3 }, (error) => {
            if (error) reject(error);
            else resolve2();
          });
        });
        return { opened: true, app: "DeepSeek Harness" };
      } catch {
      }
    }
  }
  return {
    opened: false,
    message: profile === "web" ? "\u8BF7\u5207\u5230 DSH Web \u7A97\u53E3\u5904\u7406\u8BE5\u4F1A\u8BDD\uFF08\u4F1A\u8BDD ID \u5DF2\u51C6\u5907\u590D\u5236\uFF09\u3002" : `\u8BF7\u5207\u5230 DSH (${profile}) \u7A97\u53E3\u5904\u7406\u8BE5\u4F1A\u8BDD\u3002`
  };
}
__name(openDshApplication, "openDshApplication");
function createDshControlClient(options) {
  const timeoutMs = options?.timeoutMs ?? 1800;
  const discover = options?.discover ?? (() => discoverDshSockets({ dshHome: options?.dshHome, env: options?.env }));
  const fetchSessions = options?.fetchSessions ?? ((socketPath) => requestUnixJson(socketPath, "/v1/sessions", timeoutMs));
  const fetchMessages = options?.fetchMessages ?? ((socketPath, sessionId, fetchTurns) => {
    const query = new URLSearchParams({
      scope: "tail",
      n: String(fetchTurns),
      view: "compact",
      maxChars: "160"
    });
    const path = `/v1/sessions/${encodeURIComponent(sessionId)}/messages?${query.toString()}`;
    return requestUnixJson(socketPath, path, Math.max(timeoutMs, 5e3));
  });
  const openApp = options?.openApp ?? openDshApplication;
  return {
    async snapshot() {
      const targets = discover();
      const checkedAt = Date.now();
      if (!targets.length) {
        return { online: false, profiles: [], sessions: [], checkedAt };
      }
      const settled = await Promise.all(
        targets.map(async (target) => {
          try {
            const payload = await fetchSessions(target.socketPath);
            const rawList = Array.isArray(payload?.sessions) ? payload.sessions : [];
            const sessions2 = rawList.map((item) => mapRawDshSession(target.profile, item)).filter((item) => Boolean(item));
            return {
              profile: { profile: target.profile, online: true },
              sessions: sessions2
            };
          } catch (error) {
            const code = error?.code;
            const isOffline = code === "ENOENT" || code === "ECONNREFUSED";
            return {
              profile: {
                profile: target.profile,
                online: false,
                ...isOffline ? {} : { error: error instanceof Error ? error.message : String(error) }
              },
              sessions: []
            };
          }
        })
      );
      const profiles = [];
      const sessions = [];
      for (const item of settled) {
        if (item.profile.online || item.profile.error) {
          profiles.push(item.profile);
        }
        sessions.push(...item.sessions);
      }
      const online = profiles.some((item) => item.online);
      return { online, profiles, sessions, checkedAt };
    },
    open(profile, sessionId) {
      return openApp(profile, sessionId);
    },
    async preview(profile, sessionId, previewOptions) {
      const requestedTurns = Math.max(1, Math.min(12, Math.floor(previewOptions?.turns ?? 3) || 3));
      const target = discover().find((item) => item.profile === profile);
      if (!target) {
        throw new Error(`DSH (${profile}) \u672A\u8FD0\u884C\u6216\u672A\u542F\u7528\u63A7\u5236\u63A5\u53E3\u3002`);
      }
      const raw = await fetchMessages(target.socketPath, sessionId, requestedTurns + 1);
      return buildDshSessionRecap(profile, sessionId, raw, requestedTurns);
    }
  };
}
__name(createDshControlClient, "createDshControlClient");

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
async function defaultRevealPath(targetPath) {
  if (process.platform === "darwin") {
    await new Promise((resolve2, reject) => {
      execFile2("open", ["-R", targetPath], { timeout: 3e3 }, (error) => error ? reject(error) : resolve2());
    });
    return;
  }
  if (process.platform === "win32") {
    await new Promise((resolve2, reject) => {
      execFile2("explorer", [`/select,${targetPath}`], { timeout: 3e3 }, (error) => error ? reject(error) : resolve2());
    });
    return;
  }
  await new Promise((resolve2, reject) => {
    execFile2("xdg-open", [dirname3(targetPath)], { timeout: 3e3 }, (error) => error ? reject(error) : resolve2());
  });
}
__name(defaultRevealPath, "defaultRevealPath");
function errorPayload(error) {
  if (error instanceof TaskError) {
    const status = error.code === "version_conflict" ? 409 : error.code === "not_found" || error.code === "task_not_found" ? 404 : 400;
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
  const dsh = options.dsh ?? createDshControlClient();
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
  const listBindings = /* @__PURE__ */ __name(async (taskId) => {
    if (!files.isShared) return files.bindings(taskId);
    const rows = await files.mainSessions(taskId);
    return rows.map(({ code, ...session }) => ({ taskId: code, ...session }));
  }, "listBindings");
  const bindSession = /* @__PURE__ */ __name(async (taskId, sessionId) => {
    if (files.isShared) await files.bindMain(taskId, sessionId);
    else await files.bind(taskId, sessionId);
  }, "bindSession");
  const unbindSession = /* @__PURE__ */ __name(async (taskId, sessionId) => {
    if (files.isShared) await files.unbindMain(taskId, sessionId);
    else await files.unbind(taskId, sessionId);
  }, "unbindSession");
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
      await bindSession(record.task.code, data.sessionId.trim());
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
  app.api("/api/tasks/reveal", wrap(async (data) => {
    const id = asString(data.id, "id");
    const record = await files.read(id);
    const reveal = options.revealPath ?? defaultRevealPath;
    await reveal(record.path);
    return { revealed: true, path: record.path };
  }));
  app.api("/api/bindings", wrap(async (data) => ({
    bindings: await listBindings(typeof data.taskId === "string" && data.taskId ? data.taskId : void 0)
  })));
  app.api("/api/bind", wrap(async (data) => {
    const taskId = asString(data.taskId, "taskId");
    const sessionId = asString(data.sessionId, "sessionId");
    await bindSession(taskId, sessionId);
    bumpRevision();
    return { bound: true };
  }));
  app.api("/api/unbind", wrap(async (data) => {
    const taskId = asString(data.taskId, "taskId");
    const sessionId = asString(data.sessionId, "sessionId");
    await unbindSession(taskId, sessionId);
    bumpRevision();
    return { unbound: true };
  }));
  app.api("/api/touch", wrap(async (data) => {
    const sessionId = asString(data.sessionId, "sessionId");
    if (files.isShared) return { touched: false };
    const touched = await files.touch(sessionId);
    if (touched) bumpRevision();
    return { touched };
  }));
  app.api("/api/sessions/statuses", wrap(async () => {
    const statuses = [...await ls.listConversations({ includeArchived: true, pageSize: 100 })];
    const seen = new Set(statuses.map((item) => item.sessionId));
    const bindings = await listBindings().catch(() => []);
    const now = Date.now();
    const missingIds = [...new Set(bindings.filter((item) => item.local !== false).map((item) => item.sessionId))].filter((id) => !seen.has(id) && now - (missedLookups.get(id) ?? 0) >= 3e4);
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
  app.api("/api/dsh/sessions", wrap(async () => dsh.snapshot()), "GET");
  app.api("/api/dsh/open", wrap(async (data) => {
    const profile = asString(data.profile, "profile");
    const sessionId = asString(data.sessionId, "sessionId");
    return dsh.open(profile, sessionId);
  }));
  app.api("/api/dsh/preview", wrap(async (data) => {
    const profile = asString(data.profile, "profile");
    const sessionId = asString(data.sessionId, "sessionId");
    const rawTurns = data.turns;
    const turns = typeof rawTurns === "number" && Number.isFinite(rawTurns) ? rawTurns : void 0;
    return dsh.preview(profile, sessionId, turns !== void 0 ? { turns } : void 0);
  }));
  app.api("/api/agy/composer/insert", wrap(async (data) => {
    const conversationId = typeof data.conversationId === "string" && data.conversationId.trim() ? data.conversationId.trim() : void 0;
    if (data.taskId !== void 0) {
      const record = await files.read(asString(data.taskId, "taskId"));
      const prompt = mainSessionPrompt(record, await files.promptTemplate());
      if (!conversationId || files.isShared && await files.mainTaskCode(conversationId) !== record.task.code) {
        throw new TaskError("binding_changed", "\u4E3B\u4F1A\u8BDD\u5173\u8054\u5DF2\u53D8\u5316\u3002");
      }
      return options.insertIntoComposer?.(prompt, { conversationId, promptPath: record.path }) ?? { inserted: false, reason: "bridge_unavailable" };
    }
    const text2 = asString(data.text, "text");
    if (!options.insertIntoComposer) {
      return { inserted: false, reason: "bridge_unavailable" };
    }
    return options.insertIntoComposer(text2, { conversationId });
  }));
  return {
    bumpRevision,
    dispose: unsubscribe
  };
}
__name(registerTaskmdSidecar, "registerTaskmdSidecar");
async function loadSidecarSdk() {
  const candidates = [
    process.env.ANTIGRAVITY_APP_DATA_DIR && join6(process.env.ANTIGRAVITY_APP_DATA_DIR, "lib", "node_modules", "sidecar_sdk", "index.mjs"),
    join6(homedir4(), ".gemini", "antigravity", "lib", "node_modules", "sidecar_sdk", "index.mjs")
  ].filter((item) => Boolean(item));
  for (const candidate of candidates) {
    if (existsSync4(candidate)) {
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
  const dataDir = process.env.ANTIGRAVITY_SIDECAR_DATA_DIR || join6(homedir4(), ".gemini", "antigravity", "plugin_data", "taskmd");
  const files = new TaskFiles({
    localDirectory: dataDir,
    pollIntervalMs: 1e4,
    bindingsDirectory: machineBindingsDirectory(),
    runtime: "agy"
  });
  await files.init();
  const prefs = createAgyPrefsStore(dataDir);
  let notifyPrefs;
  let composerInserter;
  const ls = createConversationServiceClient();
  const dsh = createDshControlClient();
  const sidecarDir = dirname3(fileURLToPath(import.meta.url));
  const registration = registerTaskmdSidecar(app, {
    files,
    ls,
    dsh,
    projectId: process.env.ANTIGRAVITY_PROJECT_ID || void 0,
    readAsset: /* @__PURE__ */ __name((rel) => readFileSync3(join6(sidecarDir, rel)), "readAsset"),
    prefs,
    onPrefsChanged: /* @__PURE__ */ __name((next) => notifyPrefs?.(next), "onPrefsChanged"),
    insertIntoComposer: /* @__PURE__ */ __name((text2, insertOpts) => composerInserter ? composerInserter(text2, insertOpts) : Promise.resolve({ inserted: false, reason: "bridge_unavailable" }), "insertIntoComposer")
  });
  await app.run();
  const stopCdp = startCdpComposerBridge({
    files,
    ls,
    onMutated: /* @__PURE__ */ __name(() => registration.bumpRevision(), "onMutated"),
    getPrefs: /* @__PURE__ */ __name(() => prefs.get(), "getPrefs"),
    registerPrefsNotifier: /* @__PURE__ */ __name((notifier) => {
      notifyPrefs = notifier;
    }, "registerPrefsNotifier"),
    registerComposerInserter: /* @__PURE__ */ __name((inserter) => {
      composerInserter = inserter;
    }, "registerComposerInserter")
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

react/cjs/react.production.js:
  (**
   * @license React
   * react.production.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

react/cjs/react.development.js:
  (**
   * @license React
   * react.development.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)
*/
//# sourceMappingURL=main.mjs.map
