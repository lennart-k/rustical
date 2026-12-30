import { d as template, f as Errored, g as createMemo, h as createComponent, p as Loading, s as insert, t as HeaderPortal } from "./index-CRpZh723.js";
import { n as getUser } from "./api-DH_Wgq_r.js";
// src/routes/user/index.tsx?pick=default&pick=$css&lang.tsx
var _tmpl$ = /* @__PURE__ */ template(`<a>Hello`);
var _tmpl$2 = /* @__PURE__ */ template(`<h1>User`);
var _tmpl$3 = /* @__PURE__ */ template(`<p>Welcome `);
var _tmpl$4 = /* @__PURE__ */ template(`<p role=alert>`);
function UserPage() {
	const user = createMemo(async () => {
		return (await getUser()).data;
	});
	return [
		createComponent(HeaderPortal, { get children() {
			return _tmpl$();
		} }),
		_tmpl$2(),
		createComponent(Errored, {
			fallback: (error) => (() => {
				var _el$5 = _tmpl$4();
				insert(_el$5, () => {
					return String(error());
				});
				return _el$5;
			})(),
			get children() {
				return createComponent(Loading, { get children() {
					var _el$3 = _tmpl$3();
					insert(_el$3, () => {
						return user().displayname || user().id;
					}, null);
					return _el$3;
				} });
			}
		})
	];
}
export { UserPage as default };
