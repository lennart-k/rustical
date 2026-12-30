import { d as template, h as createComponent, n as Title, s as insert } from "./index-CRpZh723.js";
// src/routes/[...404].tsx?pick=default&pick=$css&lang.tsx
var _tmpl$ = /* @__PURE__ */ template(`<main><h1>Page Not Found`);
function NotFound() {
	var _el$ = _tmpl$();
	var _el$2 = _el$.firstChild;
	insert(_el$, createComponent(Title, { children: "Not Found" }), _el$2);
	return _el$;
}
export { NotFound as default };
