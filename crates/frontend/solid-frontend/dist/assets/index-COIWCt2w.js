import { _ as createSignal, a as delegateEvents, c as readShallow, d as template, f as Errored, g as createMemo, h as createComponent, i as className, l as setAttribute, m as Show, o as effect, p as Loading, r as claimElement, s as insert, u as spread, v as omit, y as getOwner } from "./index-CRpZh723.js";
import { r as postLogin, t as getAuthOptions } from "./api-DH_Wgq_r.js";
var card_module_default = { card: "_card_1l6mo_1" };
// src/components/card.tsx
var _tmpl$$3 = /* @__PURE__ */ template(`<div>`);
function Card(props) {
	var _el$ = _tmpl$$3();
	insert(_el$, () => {
		return props.children;
	});
	effect(() => readShallow([card_module_default.card, props.class]), (_v$, _$p) => {
		className(_el$, _v$, _$p);
	});
	return _el$;
}
var button_module_default = {
	button: "_button_1lxth_1",
	"delete": "_delete_1lxth_17",
	cancel: "_cancel_1lxth_17"
};
// src/components/button.tsx
var _tmpl$$2 = /* @__PURE__ */ template(`<button>`);
function Button(props) {
	const rest = omit(props, "children", "class");
	var _el$ = _tmpl$$2();
	spread(_el$, [rest, { get "class"() {
		return [props.class, button_module_default.button];
	} }], true);
	insert(_el$, () => {
		return props.children;
	});
	return _el$;
}
// src/components/login-form.tsx
var _tmpl$$1 = /* @__PURE__ */ template(`<h2>Login`);
var _tmpl$2 = /* @__PURE__ */ template(`<form method=post><div class=_formField_hl45j_9><label>Username<input type=text name=username placeholder=username autocomplete=username required></label></div><div class=_formField_hl45j_9><label>Password<input type=password name=password placeholder=password autocomplete=current-password required></label></div><!><!>`);
var _tmpl$3 = /* @__PURE__ */ template(`<p role=alert>`);
var _tmpl$4 = /* @__PURE__ */ template(`<form method=post>`);
function LoginForm() {
	const authOptions = createMemo(async () => {
		return (await getAuthOptions()).data;
	});
	const [login, setLogin] = createSignal({ status: "idle" });
	const submitting = createMemo(() => login().status === "submitting");
	async function submitLogin(event) {
		if (login().status === "submitting") return;
		event.preventDefault();
		const formData = new FormData(event.currentTarget);
		setLogin({ status: "submitting" });
		try {
			await postLogin({ body: {
				username: formData.get("username")?.toString() ?? "",
				password: formData.get("password")?.toString() ?? ""
			} });
			window.location.replace("/frontend/user");
		} catch (e) {
			setLogin({
				status: "error",
				message: "Sign-in failed. Check your details and try again."
			});
		}
	}
	function onInput() {
		setLogin((prev) => prev.status === "error" ? { status: "idle" } : prev);
	}
	return createComponent(Card, {
		class: "_login_hl45j_1",
		get children() {
			return [
				_tmpl$$1(),
				(() => {
					var _el$2 = _tmpl$2();
					var _el$3 = _el$2.firstChild;
					var _el$6 = _el$3.firstChild.firstChild.nextSibling;
					var _el$7 = _el$3.nextSibling;
					var _el$10 = _el$7.firstChild.firstChild.nextSibling;
					var _el$11 = _el$7.nextSibling;
					var _el$12 = _el$11.nextSibling;
					_el$2._$$input = onInput;
					_el$2.addEventListener("submit", submitLogin);
					insert(_el$2, createComponent(Button, {
						type: "submit",
						get disabled() {
							return submitting();
						},
						get children() {
							return submitting() ? "Logging in..." : "Login";
						}
					}), _el$11);
					insert(_el$2, () => {
						const state = login();
						if (state.status !== "error") return null;
						var _el$13 = _tmpl$3();
						insert(_el$13, () => {
							return state.message;
						});
						return _el$13;
					}, _el$12);
					effect(() => {
						return {
							e: submitting(),
							t: submitting()
						};
					}, ({ e, t }, _p$) => {
						e !== _p$?.e && setAttribute(_el$6, "disabled", e);
						t !== _p$?.t && setAttribute(_el$10, "disabled", t);
					});
					return _el$2;
				})(),
				createComponent(Errored, {
					fallback: (error) => (() => {
						var _el$14 = _tmpl$3();
						insert(_el$14, () => {
							return String(error());
						});
						return _el$14;
					})(),
					get children() {
						return createComponent(Loading, { get children() {
							return createComponent(Show, {
								get when() {
									return authOptions()?.oidc;
								},
								children: (oidc) => (() => {
									var _el$15 = _tmpl$4();
									var _o$ = getOwner();
									insert(_el$15, createComponent(Button, {
										type: "submit",
										get children() {
											return oidc().name;
										}
									}));
									effect(() => oidc().redirect_url, (_v$, _$p) => {
										_v$ !== _$p && setAttribute(_el$15, "action", _v$);
										claimElement(_el$15, _o$);
									});
									return _el$15;
								})()
							});
						} });
					}
				})
			];
		}
	});
}
delegateEvents(["input"]);
// src/routes/login/index.tsx?pick=default&pick=$css&lang.tsx
var _tmpl$ = /* @__PURE__ */ template(`<div class=_login_10mbk_1>`);
function Login() {
	var _el$ = _tmpl$();
	insert(_el$, createComponent(LoginForm, {}));
	return _el$;
}
export { Login as default };
