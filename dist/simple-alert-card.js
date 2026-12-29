// node_modules/@lit/reactive-element/css-tag.js
var f = globalThis, p = f.ShadowRoot && (f.ShadyCSS === void 0 || f.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, m = Symbol(), ae = /* @__PURE__ */ new WeakMap(), i = class {
	constructor(e, t, n) {
		if (this._$cssResult$ = !0, n !== m) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
		this.cssText = e, this.t = t;
	}
	get styleSheet() {
		let e = this.o, t = this.t;
		if (p && e === void 0) {
			let n = t !== void 0 && t.length === 1;
			n && (e = ae.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), n && ae.set(t, e));
		}
		return e;
	}
	toString() {
		return this.cssText;
	}
}, a = (e) => new i(typeof e == "string" ? e : e + "", void 0, m), o = (e, ...t) => new i(e.length === 1 ? e[0] : t.reduce((t, n, r) => t + ((e) => {
	if (!0 === e._$cssResult$) return e.cssText;
	if (typeof e == "number") return e;
	throw Error("Value passed to 'css' function must be a 'css' function result: " + e + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
})(n) + e[r + 1], e[0]), e, m), s = (e, t) => {
	if (p) e.adoptedStyleSheets = t.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
	else for (let n of t) {
		let t = document.createElement("style"), r = f.litNonce;
		r !== void 0 && t.setAttribute("nonce", r), t.textContent = n.cssText, e.appendChild(t);
	}
}, c = p ? (e) => e : (e) => e instanceof CSSStyleSheet ? ((e) => {
	let t = "";
	for (let n of e.cssRules) t += n.cssText;
	return a(t);
})(e) : e, 
// node_modules/@lit/reactive-element/reactive-element.js
{ is: l, defineProperty: u, getOwnPropertyDescriptor: d, getOwnPropertyNames: ee, getOwnPropertySymbols: te, getPrototypeOf: ne } = Object, e = globalThis, t = e.trustedTypes, re = t ? t.emptyScript : "", n = e.reactiveElementPolyfillSupport, h = (e, t) => e, g = {
	toAttribute(e, t) {
		switch (t) {
			case Boolean:
				e = e ? re : null;
				break;
			case Object:
			case Array: e = e == null ? e : JSON.stringify(e);
		}
		return e;
	},
	fromAttribute(e, t) {
		let n = e;
		switch (t) {
			case Boolean:
				n = e !== null;
				break;
			case Number:
				n = e === null ? null : Number(e);
				break;
			case Object:
			case Array: try {
				n = JSON.parse(e);
			} catch {
				n = null;
			}
		}
		return n;
	}
}, _ = (e, t) => !l(e, t), ie = {
	attribute: !0,
	type: String,
	converter: g,
	reflect: !1,
	useDefault: !1,
	hasChanged: _
};
Symbol.metadata ??= Symbol("metadata"), e.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
var v = class extends HTMLElement {
	static addInitializer(e) {
		this._$Ei(), (this.l ??= []).push(e);
	}
	static get observedAttributes() {
		return this.finalize(), this._$Eh && [...this._$Eh.keys()];
	}
	static createProperty(e, t = ie) {
		if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
			let n = Symbol(), r = this.getPropertyDescriptor(e, n, t);
			r !== void 0 && u(this.prototype, e, r);
		}
	}
	static getPropertyDescriptor(e, t, n) {
		let { get: r, set: i } = d(this.prototype, e) ?? {
			get() {
				return this[t];
			},
			set(e) {
				this[t] = e;
			}
		};
		return {
			get: r,
			set(t) {
				let a = r?.call(this);
				i?.call(this, t), this.requestUpdate(e, a, n);
			},
			configurable: !0,
			enumerable: !0
		};
	}
	static getPropertyOptions(e) {
		return this.elementProperties.get(e) ?? ie;
	}
	static _$Ei() {
		if (this.hasOwnProperty(h("elementProperties"))) return;
		let e = ne(this);
		e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
	}
	static finalize() {
		if (this.hasOwnProperty(h("finalized"))) return;
		if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(h("properties"))) {
			let e = this.properties, t = [...ee(e), ...te(e)];
			for (let n of t) this.createProperty(n, e[n]);
		}
		let e = this[Symbol.metadata];
		if (e !== null) {
			let t = litPropertyMetadata.get(e);
			if (t !== void 0) for (let [e, n] of t) this.elementProperties.set(e, n);
		}
		this._$Eh = /* @__PURE__ */ new Map();
		for (let [e, t] of this.elementProperties) {
			let n = this._$Eu(e, t);
			n !== void 0 && this._$Eh.set(n, e);
		}
		this.elementStyles = this.finalizeStyles(this.styles);
	}
	static finalizeStyles(e) {
		let t = [];
		if (Array.isArray(e)) {
			let n = new Set(e.flat(1 / 0).reverse());
			for (let e of n) t.unshift(c(e));
		} else e !== void 0 && t.push(c(e));
		return t;
	}
	static _$Eu(e, t) {
		let n = t.attribute;
		return !1 === n ? void 0 : typeof n == "string" ? n : typeof e == "string" ? e.toLowerCase() : void 0;
	}
	constructor() {
		super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
	}
	_$Ev() {
		this._$ES = new Promise((e) => this.enableUpdating = e), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((e) => e(this));
	}
	addController(e) {
		(this._$EO ??= /* @__PURE__ */ new Set()).add(e), this.renderRoot !== void 0 && this.isConnected && e.hostConnected?.();
	}
	removeController(e) {
		this._$EO?.delete(e);
	}
	_$E_() {
		let e = /* @__PURE__ */ new Map(), t = this.constructor.elementProperties;
		for (let n of t.keys()) this.hasOwnProperty(n) && (e.set(n, this[n]), delete this[n]);
		e.size > 0 && (this._$Ep = e);
	}
	createRenderRoot() {
		let e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
		return s(e, this.constructor.elementStyles), e;
	}
	connectedCallback() {
		this.renderRoot ??= this.createRenderRoot(), this.enableUpdating(!0), this._$EO?.forEach((e) => e.hostConnected?.());
	}
	enableUpdating(e) {}
	disconnectedCallback() {
		this._$EO?.forEach((e) => e.hostDisconnected?.());
	}
	attributeChangedCallback(e, t, n) {
		this._$AK(e, n);
	}
	_$ET(e, t) {
		let n = this.constructor.elementProperties.get(e), r = this.constructor._$Eu(e, n);
		if (r !== void 0 && !0 === n.reflect) {
			let i = (n.converter?.toAttribute === void 0 ? g : n.converter).toAttribute(t, n.type);
			this._$Em = e, i == null ? this.removeAttribute(r) : this.setAttribute(r, i), this._$Em = null;
		}
	}
	_$AK(e, t) {
		let n = this.constructor, r = n._$Eh.get(e);
		if (r !== void 0 && this._$Em !== r) {
			let e = n.getPropertyOptions(r), i = typeof e.converter == "function" ? { fromAttribute: e.converter } : e.converter?.fromAttribute === void 0 ? g : e.converter;
			this._$Em = r;
			let a = i.fromAttribute(t, e.type);
			this[r] = a ?? this._$Ej?.get(r) ?? a, this._$Em = null;
		}
	}
	requestUpdate(e, t, n, r = !1, i) {
		if (e !== void 0) {
			let a = this.constructor;
			if (!1 === r && (i = this[e]), n ??= a.getPropertyOptions(e), !((n.hasChanged ?? _)(i, t) || n.useDefault && n.reflect && i === this._$Ej?.get(e) && !this.hasAttribute(a._$Eu(e, n)))) return;
			this.C(e, t, n);
		}
		!1 === this.isUpdatePending && (this._$ES = this._$EP());
	}
	C(e, t, { useDefault: n, reflect: r, wrapped: i }, a) {
		n && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(e) && (this._$Ej.set(e, a ?? t ?? this[e]), !0 !== i || a !== void 0) || (this._$AL.has(e) || (this.hasUpdated || n || (t = void 0), this._$AL.set(e, t)), !0 === r && this._$Em !== e && (this._$Eq ??= /* @__PURE__ */ new Set()).add(e));
	}
	async _$EP() {
		this.isUpdatePending = !0;
		try {
			await this._$ES;
		} catch (e) {
			Promise.reject(e);
		}
		let e = this.scheduleUpdate();
		return e != null && await e, !this.isUpdatePending;
	}
	scheduleUpdate() {
		return this.performUpdate();
	}
	performUpdate() {
		if (!this.isUpdatePending) return;
		if (!this.hasUpdated) {
			if (this.renderRoot ??= this.createRenderRoot(), this._$Ep) {
				for (let [e, t] of this._$Ep) this[e] = t;
				this._$Ep = void 0;
			}
			let e = this.constructor.elementProperties;
			if (e.size > 0) for (let [t, n] of e) {
				let { wrapped: e } = n, r = this[t];
				!0 !== e || this._$AL.has(t) || r === void 0 || this.C(t, void 0, n, r);
			}
		}
		let e = !1, t = this._$AL;
		try {
			(e = this.shouldUpdate(t)) ? (this.willUpdate(t), this._$EO?.forEach((e) => e.hostUpdate?.()), this.update(t)) : this._$EM();
		} catch (t) {
			throw e = !1, this._$EM(), t;
		}
		e && this._$AE(t);
	}
	willUpdate(e) {}
	_$AE(e) {
		this._$EO?.forEach((e) => e.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(e)), this.updated(e);
	}
	_$EM() {
		this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = !1;
	}
	get updateComplete() {
		return this.getUpdateComplete();
	}
	getUpdateComplete() {
		return this._$ES;
	}
	shouldUpdate(e) {
		return !0;
	}
	update(e) {
		this._$Eq &&= this._$Eq.forEach((e) => this._$ET(e, this[e])), this._$EM();
	}
	updated(e) {}
	firstUpdated(e) {}
};
v.elementStyles = [], v.shadowRootOptions = { mode: "open" }, v[h("elementProperties")] = /* @__PURE__ */ new Map(), v[h("finalized")] = /* @__PURE__ */ new Map(), n?.({ ReactiveElement: v }), (e.reactiveElementVersions ??= []).push("2.1.2");
// node_modules/lit-html/lit-html.js
var r = globalThis, y = (e) => e, b = r.trustedTypes, oe = b ? b.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, x = "$lit$", S = `lit$${Math.random().toFixed(9).slice(2)}$`, se = "?" + S, ce = `<${se}>`, C = document, w = () => C.createComment(""), T = (e) => e === null || typeof e != "object" && typeof e != "function", E = Array.isArray, D = "[ 	\n\f\r]", O = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, le = /-->/g, ue = />/g, k = RegExp(`>|${D}(?:([^\\s"'>=/]+)(${D}*=${D}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), de = /'/g, et = /"/g, tt = /^(?:script|style|textarea|title)$/i, A = ((e) => (t, ...n) => ({
	_$litType$: e,
	strings: t,
	values: n
}))(1), j = Symbol.for("lit-noChange"), M = Symbol.for("lit-nothing"), nt = /* @__PURE__ */ new WeakMap(), N = C.createTreeWalker(C, 129);
function rt(e, t) {
	if (!E(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
	return oe === void 0 ? t : oe.createHTML(t);
}
var it = (e, t) => {
	let n = e.length - 1, r = [], i, a = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = O;
	for (let t = 0; t < n; t++) {
		let n = e[t], s, c, l = -1, u = 0;
		for (; u < n.length && (o.lastIndex = u, (c = o.exec(n)) !== null);) u = o.lastIndex, o === O ? c[1] === "!--" ? o = le : c[1] === void 0 ? c[2] === void 0 ? c[3] !== void 0 && (o = k) : (tt.test(c[2]) && (i = RegExp("</" + c[2], "g")), o = k) : o = ue : o === k ? c[0] === ">" ? (o = i ?? O, l = -1) : c[1] === void 0 ? l = -2 : (l = o.lastIndex - c[2].length, s = c[1], o = c[3] === void 0 ? k : c[3] === "\"" ? et : de) : o === et || o === de ? o = k : o === le || o === ue ? o = O : (o = k, i = void 0);
		let d = o === k && e[t + 1].startsWith("/>") ? " " : "";
		a += o === O ? n + ce : l >= 0 ? (r.push(s), n.slice(0, l) + x + n.slice(l) + S + d) : n + S + (l === -2 ? t : d);
	}
	return [rt(e, a + (e[n] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), r];
}, P = class e {
	constructor({ strings: t, _$litType$: n }, r) {
		let i;
		this.parts = [];
		let a = 0, o = 0, s = t.length - 1, c = this.parts, [l, u] = it(t, n);
		if (this.el = e.createElement(l, r), N.currentNode = this.el.content, n === 2 || n === 3) {
			let e = this.el.content.firstChild;
			e.replaceWith(...e.childNodes);
		}
		for (; (i = N.nextNode()) !== null && c.length < s;) {
			if (i.nodeType === 1) {
				if (i.hasAttributes()) for (let e of i.getAttributeNames()) if (e.endsWith(x)) {
					let t = u[o++], n = i.getAttribute(e).split(S), r = /([.?@])?(.*)/.exec(t);
					c.push({
						type: 1,
						index: a,
						name: r[2],
						strings: n,
						ctor: r[1] === "." ? ot : r[1] === "?" ? st : r[1] === "@" ? ct : L
					}), i.removeAttribute(e);
				} else e.startsWith(S) && (c.push({
					type: 6,
					index: a
				}), i.removeAttribute(e));
				if (tt.test(i.tagName)) {
					let e = i.textContent.split(S), t = e.length - 1;
					if (t > 0) {
						i.textContent = b ? b.emptyScript : "";
						for (let n = 0; n < t; n++) i.append(e[n], w()), N.nextNode(), c.push({
							type: 2,
							index: ++a
						});
						i.append(e[t], w());
					}
				}
			} else if (i.nodeType === 8) {
				if (i.data === se) c.push({
					type: 2,
					index: a
				});
				else {
					let e = -1;
					for (; (e = i.data.indexOf(S, e + 1)) !== -1;) c.push({
						type: 7,
						index: a
					}), e += S.length - 1;
				}
			}
			a++;
		}
	}
	static createElement(e, t) {
		let n = C.createElement("template");
		return n.innerHTML = e, n;
	}
};
function F(e, t, n = e, r) {
	if (t === j) return t;
	let i = r === void 0 ? n._$Cl : n._$Co?.[r], a = T(t) ? void 0 : t._$litDirective$;
	return i?.constructor !== a && (i?._$AO?.(!1), a === void 0 ? i = void 0 : (i = new a(e))._$AT(e, n, r), r === void 0 ? n._$Cl = i : (n._$Co ??= [])[r] = i), i !== void 0 && (t = F(e, i._$AS(e, t.values), i, r)), t;
}
var at = class {
	constructor(e, t) {
		this._$AV = [], this._$AN = void 0, this._$AD = e, this._$AM = t;
	}
	get parentNode() {
		return this._$AM.parentNode;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	u(e) {
		let { el: { content: t }, parts: n } = this._$AD, r = (e?.creationScope ?? C).importNode(t, !0);
		N.currentNode = r;
		let i = N.nextNode(), a = 0, o = 0, s = n[0];
		for (; s !== void 0;) {
			if (a === s.index) {
				let t;
				s.type === 2 ? t = new I(i, i.nextSibling, this, e) : s.type === 1 ? t = new s.ctor(i, s.name, s.strings, this, e) : s.type === 6 && (t = new lt(i, this, e)), this._$AV.push(t), s = n[++o];
			}
			a !== s?.index && (i = N.nextNode(), a++);
		}
		return N.currentNode = C, r;
	}
	p(e) {
		let t = 0;
		for (let n of this._$AV) n !== void 0 && (n.strings === void 0 ? n._$AI(e[t]) : (n._$AI(e, n, t), t += n.strings.length - 2)), t++;
	}
}, I = class e {
	get _$AU() {
		return this._$AM?._$AU ?? this._$Cv;
	}
	constructor(e, t, n, r) {
		this.type = 2, this._$AH = M, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = n, this.options = r, this._$Cv = r?.isConnected ?? !0;
	}
	get parentNode() {
		let e = this._$AA.parentNode, t = this._$AM;
		return t !== void 0 && e?.nodeType === 11 && (e = t.parentNode), e;
	}
	get startNode() {
		return this._$AA;
	}
	get endNode() {
		return this._$AB;
	}
	_$AI(e, t = this) {
		e = F(this, e, t), T(e) ? e === M || e == null || e === "" ? (this._$AH !== M && this._$AR(), this._$AH = M) : e !== this._$AH && e !== j && this._(e) : e._$litType$ === void 0 ? e.nodeType === void 0 ? ((e) => E(e) || typeof e?.[Symbol.iterator] == "function")(e) ? this.k(e) : this._(e) : this.T(e) : this.$(e);
	}
	O(e) {
		return this._$AA.parentNode.insertBefore(e, this._$AB);
	}
	T(e) {
		this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
	}
	_(e) {
		this._$AH !== M && T(this._$AH) ? this._$AA.nextSibling.data = e : this.T(C.createTextNode(e)), this._$AH = e;
	}
	$(e) {
		let { values: t, _$litType$: n } = e, r = typeof n == "number" ? this._$AC(e) : (n.el === void 0 && (n.el = P.createElement(rt(n.h, n.h[0]), this.options)), n);
		if (this._$AH?._$AD === r) this._$AH.p(t);
		else {
			let e = new at(r, this), n = e.u(this.options);
			e.p(t), this.T(n), this._$AH = e;
		}
	}
	_$AC(e) {
		let t = nt.get(e.strings);
		return t === void 0 && nt.set(e.strings, t = new P(e)), t;
	}
	k(t) {
		E(this._$AH) || (this._$AH = [], this._$AR());
		let n = this._$AH, r, i = 0;
		for (let a of t) i === n.length ? n.push(r = new e(this.O(w()), this.O(w()), this, this.options)) : r = n[i], r._$AI(a), i++;
		i < n.length && (this._$AR(r && r._$AB.nextSibling, i), n.length = i);
	}
	_$AR(e = this._$AA.nextSibling, t) {
		for (this._$AP?.(!1, !0, t); e !== this._$AB;) {
			let t = y(e).nextSibling;
			y(e).remove(), e = t;
		}
	}
	setConnected(e) {
		this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
	}
}, L = class {
	get tagName() {
		return this.element.tagName;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	constructor(e, t, n, r, i) {
		this.type = 1, this._$AH = M, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = i, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(/* @__PURE__ */ new String()), this.strings = n) : this._$AH = M;
	}
	_$AI(e, t = this, n, r) {
		let i = this.strings, a = !1;
		if (i === void 0) e = F(this, e, t, 0), (a = !T(e) || e !== this._$AH && e !== j) && (this._$AH = e);
		else {
			let r = e, o, s;
			for (e = i[0], o = 0; o < i.length - 1; o++) (s = F(this, r[n + o], t, o)) === j && (s = this._$AH[o]), a ||= !T(s) || s !== this._$AH[o], s === M ? e = M : e !== M && (e += (s ?? "") + i[o + 1]), this._$AH[o] = s;
		}
		a && !r && this.j(e);
	}
	j(e) {
		e === M ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
	}
}, ot = class extends L {
	constructor() {
		super(...arguments), this.type = 3;
	}
	j(e) {
		this.element[this.name] = e === M ? void 0 : e;
	}
}, st = class extends L {
	constructor() {
		super(...arguments), this.type = 4;
	}
	j(e) {
		this.element.toggleAttribute(this.name, !!e && e !== M);
	}
}, ct = class extends L {
	constructor(e, t, n, r, i) {
		super(e, t, n, r, i), this.type = 5;
	}
	_$AI(e, t = this) {
		if ((e = F(this, e, t, 0) ?? M) === j) return;
		let n = this._$AH, r = e === M && n !== M || e.capture !== n.capture || e.once !== n.once || e.passive !== n.passive, i = e !== M && (n === M || r);
		r && this.element.removeEventListener(this.name, this, n), i && this.element.addEventListener(this.name, this, e), this._$AH = e;
	}
	handleEvent(e) {
		typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
	}
}, lt = class {
	constructor(e, t, n) {
		this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = n;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AI(e) {
		F(this, e);
	}
};
(0, r.litHtmlPolyfillSupport)?.(P, I), (r.litHtmlVersions ??= []).push("3.3.3");
var R = (e, t, n) => {
	let r = n?.renderBefore ?? t, i = r._$litPart$;
	if (i === void 0) {
		let e = n?.renderBefore ?? null;
		r._$litPart$ = i = new I(t.insertBefore(w(), e), e, void 0, n ?? {});
	}
	return i._$AI(e), i;
}, 
// node_modules/lit-element/lit-element.js
z = globalThis, B = class extends v {
	constructor() {
		super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
	}
	createRenderRoot() {
		let e = super.createRenderRoot();
		return this.renderOptions.renderBefore ??= e.firstChild, e;
	}
	update(e) {
		let t = this.render();
		this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = R(t, this.renderRoot, this.renderOptions);
	}
	connectedCallback() {
		super.connectedCallback(), this._$Do?.setConnected(!0);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._$Do?.setConnected(!1);
	}
	render() {
		return j;
	}
};
B._$litElement$ = !0, B.finalized = !0, z.litElementHydrateSupport?.({ LitElement: B }), (0, z.litElementPolyfillSupport)?.({ LitElement: B }), (z.litElementVersions ??= []).push("4.2.2");
// src/logic/condition.ts
var ut = ["unavailable", "unknown"], V = class extends Error {};
function dt(e) {
	if (!e || typeof e != "object") throw new V("invalid_config");
	if (!e.entity || typeof e.entity != "string") throw new V("entity_required");
	let t = e.trigger ?? "condition";
	if (t !== "condition" && t !== "change") throw new V("invalid_trigger");
	let n = e.above !== void 0 || e.below !== void 0;
	if (e.state !== void 0 && n) throw new V("state_and_threshold");
	for (let t of ["above", "below"]) if (e[t] !== void 0 && (typeof e[t] != "number" || Number.isNaN(e[t]))) throw new V("invalid_number");
	if (t === "condition" && e.state === void 0 && !n) {
		let t = e.entity.split(".")[0];
		if (![
			"binary_sensor",
			"switch",
			"light",
			"input_boolean"
		].includes(t)) throw new V("condition_required");
	}
	return {
		...e,
		trigger: t
	};
}
function H(e) {
	return ut.includes(e);
}
function en(e, t) {
	if (!t) return !1;
	let n = t.state, r = function(e) {
		if (e.state !== void 0 && e.state !== null) return (Array.isArray(e.state) ? e.state : [e.state]).map((e) => String(e));
	}(e);
	if (r) return r.includes(n);
	if (H(n)) return !1;
	let i = e.above !== void 0, a = e.below !== void 0;
	if (i || a) {
		let t = Number(n);
		return !(n.trim() === "" || Number.isNaN(t) || i && !(t > e.above) || a && !(t < e.below));
	}
	return n === "on";
}
// src/logic/engine.ts
var tn = {
	now: () => Date.now(),
	setTimeout: (e, t) => setTimeout(e, t),
	clearTimeout: (e) => clearTimeout(e)
}, nn = class {
	constructor(e, t, n, r, i) {
		this.config = e, this.storageKey = t, this.storage = n, this.clock = r, this.onChange = i, this.visible = !1, this.appearCount = 0, this.active = !1, this.initialised = !1, this.changeShown = !1;
	}
	setConfig(e) {
		this.config = e;
	}
	update(e) {
		let t = this.visible;
		if ((this.config.trigger ?? "condition") === "condition") this.active = en(this.config, e), this.active || this.storage.remove(this.storageKey);
		else {
			let t = e?.state;
			if (this.initialised && t !== void 0 && t !== this.lastState) {
				let n = H(t) || this.lastState !== void 0 && H(this.lastState), r = Array.isArray(this.config.state) || this.config.state !== void 0 ? en(this.config, e) : !1;
				(!n || r) && this.showChange();
			}
			t !== void 0 && (this.lastState = t, this.initialised = !0);
		}
		this.recompute(t);
	}
	showChange() {
		this.changeShown = !0, this.storage.remove(this.storageKey), this.clearTimer();
		let e = this.config.auto_hide;
		e && e > 0 && (this.timer = this.clock.setTimeout(() => {
			this.changeShown = !1, this.recompute(!0);
		}, e * 1e3));
	}
	snoozeActive() {
		let e = this.storage.get(this.storageKey), t;
		if (!e) return !1;
		try {
			t = JSON.parse(e);
		} catch {
			return this.storage.remove(this.storageKey), !1;
		}
		return t.until === null || this.clock.now() < t.until || (this.storage.remove(this.storageKey), !1);
	}
	recompute(e) {
		let t = (this.config.trigger ?? "condition") === "condition" ? this.active : this.changeShown, n = t && this.snoozeActive();
		this.visible = t && !n, this.scheduleSnoozeWake(), this.visible && !e && this.appearCount++, this.visible !== e && this.onChange();
	}
	scheduleSnoozeWake() {
		if ((this.config.trigger ?? "condition") !== "condition") return;
		this.clearTimer();
		let e = this.storage.get(this.storageKey);
		if (e && this.active) try {
			let t = JSON.parse(e);
			if (t.until === null) return;
			let n = Math.max(0, t.until - this.clock.now());
			this.timer = this.clock.setTimeout(() => this.recompute(this.visible), n + 5);
		} catch {}
	}
	snooze(e) {
		let t = e > 0 ? this.clock.now() + e * 6e4 : null;
		this.storage.set(this.storageKey, JSON.stringify({ until: t }));
		let n = this.visible;
		this.recompute(n);
	}
	dismiss() {
		(this.config.trigger ?? "condition") === "change" ? (this.changeShown = !1, this.clearTimer(), this.recompute(this.visible)) : this.snooze(0);
	}
	clearTimer() {
		this.timer !== void 0 && this.clock.clearTimeout(this.timer), this.timer = void 0;
	}
	destroy() {
		this.clearTimer();
	}
}, 
// src/logic/template.ts
rn = /^entity:([a-z0-9_]+\.[a-z0-9_]+)(?::(state|value|name|attr:.+))?$/i, an = /\{(state|value|name|attr:[^{}]+|entity:[^{}]+)\}/g;
function on(e) {
	let t = e ? e.state : "", n = e && typeof e.attributes.unit_of_measurement == "string" ? e.attributes.unit_of_measurement : "";
	return n && t && !["unavailable", "unknown"].includes(t) ? `${t} ${n}` : t;
}
function sn(e, t) {
	let n = e?.attributes[t.trim()];
	return n == null ? "" : typeof n == "object" ? JSON.stringify(n) : String(n);
}
function U(e, t) {
	let n = t.entity;
	return e.replace(an, (e, r) => {
		if (r === "name") return t.name;
		if (r === "value") return n ? n.state : "";
		if (r === "state") return on(n);
		if (r.startsWith("attr:")) return sn(n, r.slice(5));
		let i = rn.exec(r);
		if (!i) return e;
		let a = i[1].toLowerCase(), o = t.lookup?.(a), s = i[2] ?? "state";
		return s === "state" ? on(o) : s === "value" ? o ? o.state : "" : s === "name" ? function(e, t) {
			let n = e?.attributes.friendly_name;
			return typeof n == "string" ? n : t;
		}(o, a) : sn(o, s.slice(5));
	});
}
// src/hass.ts
function W(e) {
	return e?.locale?.language ?? e?.language ?? e?.selectedLanguage;
}
function G(e, t, n) {
	e.dispatchEvent(new CustomEvent(t, {
		detail: n,
		bubbles: !0,
		composed: !0
	}));
}
// src/localize.ts
var cn = {
	entity_required: "Configuration error: `entity` is required.",
	invalid_config: "Configuration error: invalid configuration.",
	invalid_trigger: "Configuration error: `trigger` must be `condition` or `change`.",
	state_and_threshold: "Configuration error: `state` cannot be combined with `above`/`below`.",
	invalid_number: "Configuration error: `above`/`below` must be numbers.",
	condition_required: "Configuration error: set `state`, `above` or `below` for this entity.",
	entity_missing: "Entity not found",
	close: "Close",
	preview: "Preview",
	snooze_for: "Snooze for {t}",
	snooze_until_clear: "Until the problem clears",
	details: "Entity details",
	open: "Open",
	solution: "Solution",
	min: "{n} min",
	hour: "{n} h",
	e_entity: "Entity",
	e_trigger: "Trigger",
	e_trigger_condition: "While condition is met",
	e_trigger_change: "On every state change",
	e_state: "Show when state is",
	e_above: "Above",
	e_below: "Below",
	e_message: "Text",
	e_message_help: "Variables: {state} (value with unit), {value}, {name}, {attr:name}, {entity:sensor.id} (another entity)",
	e_style: "Style",
	e_style_error: "Error (red)",
	e_style_warning: "Warning (amber)",
	e_style_info: "Info (blue)",
	e_style_success: "Success (green)",
	e_color: "Custom colour (overrides style)",
	e_icon: "Icon",
	e_size: "Size",
	e_size_normal: "Normal",
	e_size_compact: "Compact",
	e_tap: "On tap",
	e_tap_popup: "Open popup",
	e_tap_more_info: "Entity details only",
	e_tap_navigate: "Navigate",
	e_tap_none: "Nothing",
	e_more: "More settings",
	e_popup_title: "Popup title",
	e_solution: "Solution (text or steps)",
	e_nav_path: "Navigate to (path)",
	e_nav_label: "Navigate button label",
	e_snooze: "Snooze options (minutes, 0 = until it clears)",
	e_more_info: "Show entity details button",
	e_dismissible: "Show small close (×) button",
	e_auto_hide: "Auto-hide after (seconds)",
	e_sound: "Play a sound",
	e_sound_url: "Custom sound URL",
	e_sound_volume: "Volume",
	e_unavailable: "Unavailable",
	e_unknown: "Unknown",
	e_insert: "Insert value",
	e_insert_entity: "Entity to insert",
	e_insert_what: "What to insert",
	e_insert_state: "State with unit",
	e_insert_value: "Value without unit",
	e_insert_name: "Name",
	e_insert_attr: "Attribute",
	e_insert_attr_name: "Attribute name",
	e_insert_btn: "Insert into text",
	e_preview: "Preview",
	e_test_sound: "Test sound"
}, ln = {
	entity_required: "Chyba konfigurácie: chýba `entity`.",
	invalid_config: "Chyba konfigurácie: neplatná konfigurácia.",
	invalid_trigger: "Chyba konfigurácie: `trigger` musí byť `condition` alebo `change`.",
	state_and_threshold: "Chyba konfigurácie: `state` sa nedá kombinovať s `above`/`below`.",
	invalid_number: "Chyba konfigurácie: `above`/`below` musia byť čísla.",
	condition_required: "Chyba konfigurácie: pre túto entitu nastav `state`, `above` alebo `below`.",
	entity_missing: "Entita sa nenašla",
	close: "Zavrieť",
	preview: "Náhľad",
	snooze_for: "Odložiť o {t}",
	snooze_until_clear: "Do vyriešenia problému",
	details: "Detail entity",
	open: "Otvoriť",
	solution: "Riešenie",
	min: "{n} min",
	hour: "{n} h",
	e_entity: "Entita",
	e_trigger: "Spúšťač",
	e_trigger_condition: "Kým platí podmienka",
	e_trigger_change: "Pri každej zmene stavu",
	e_state: "Zobraziť, keď je stav",
	e_above: "Nad",
	e_below: "Pod",
	e_message: "Text",
	e_message_help: "Premenné: {state} (hodnota s jednotkou), {value}, {name}, {attr:názov}, {entity:sensor.id} (iná entita)",
	e_style: "Štýl",
	e_style_error: "Chyba (červená)",
	e_style_warning: "Varovanie (oranžová)",
	e_style_info: "Info (modrá)",
	e_style_success: "Úspech (zelená)",
	e_color: "Vlastná farba (prebije štýl)",
	e_icon: "Ikona",
	e_size: "Veľkosť",
	e_size_normal: "Normálna",
	e_size_compact: "Kompaktná",
	e_tap: "Po ťuknutí",
	e_tap_popup: "Otvoriť popup",
	e_tap_more_info: "Iba detail entity",
	e_tap_navigate: "Prejsť na stránku",
	e_tap_none: "Nič",
	e_more: "Ďalšie nastavenia",
	e_popup_title: "Nadpis popupu",
	e_solution: "Riešenie (text alebo kroky)",
	e_nav_path: "Prejsť na (cesta)",
	e_nav_label: "Text tlačidla navigácie",
	e_snooze: "Možnosti odloženia (minúty, 0 = do vyriešenia)",
	e_more_info: "Zobraziť tlačidlo detailu entity",
	e_dismissible: "Zobraziť malé tlačidlo zavrieť (×)",
	e_auto_hide: "Automaticky skryť po (sekundách)",
	e_sound: "Prehrať zvuk",
	e_sound_url: "URL vlastného zvuku",
	e_sound_volume: "Hlasitosť",
	e_unavailable: "Nedostupné",
	e_unknown: "Neznáme",
	e_insert: "Vložiť hodnotu",
	e_insert_entity: "Entita na vloženie",
	e_insert_what: "Čo vložiť",
	e_insert_state: "Stav s jednotkou",
	e_insert_value: "Hodnota bez jednotky",
	e_insert_name: "Názov",
	e_insert_attr: "Atribút",
	e_insert_attr_name: "Názov atribútu",
	e_insert_btn: "Vložiť do textu",
	e_preview: "Náhľad",
	e_test_sound: "Vyskúšať zvuk"
};
function K(e) {
	let t = (e ?? "en").toLowerCase().startsWith("sk") ? ln : cn;
	return (e, n) => {
		let r = t[e] ?? cn[e] ?? e;
		if (n) for (let [e, t] of Object.entries(n)) r = r.replace(`{${e}}`, String(t));
		return r;
	};
}
// src/sound.ts
var un;
function dn(e, t = .4) {
	let n = Math.min(1, Math.max(0, t));
	try {
		if (e) {
			let t = new Audio(e);
			t.volume = n, t.play().catch(() => void 0);
			return;
		}
		let t = window.AudioContext ?? window.webkitAudioContext;
		if (!t) return;
		un ??= new t();
		let r = un;
		r.resume().catch(() => void 0);
		let i = r.createOscillator(), a = r.createGain(), o = r.currentTime;
		i.type = "sine", i.frequency.setValueAtTime(660, o), i.frequency.exponentialRampToValueAtTime(880, o + .18), a.gain.setValueAtTime(1e-4, o), a.gain.exponentialRampToValueAtTime(Math.max(1e-4, n * .5), o + .03), a.gain.exponentialRampToValueAtTime(1e-4, o + .45), i.connect(a).connect(r.destination), i.start(o), i.stop(o + .5);
	} catch {}
}
// src/logic/insert.ts
function er(e, t, n = "") {
	let r = e.trim();
	switch (t) {
		case "state": return `{entity:${r}}`;
		case "attr": return `{entity:${r}:attr:${n.trim()}}`;
		default: return `{entity:${r}:${t}}`;
	}
}
// src/zapny-simple-alert-card-editor.ts
var tr = [
	"binary_sensor",
	"switch",
	"light",
	"input_boolean"
];
function nr(e, t) {
	return e && (t.startsWith("sensor.") || t.startsWith("input_number.") || t.startsWith("number.")) ? e.attributes.unit_of_measurement !== void 0 || e.attributes.state_class !== void 0 || t.startsWith("input_number.") || t.startsWith("number.") : !1;
}
var rr = class extends B {
	static {
		this.properties = {
			hass: { attribute: !1 },
			_config: { state: !0 },
			_insOpen: { state: !0 },
			_insEntity: { state: !0 },
			_insKind: { state: !0 },
			_insAttr: { state: !0 }
		};
	}
	constructor() {
		super(), this._labels = (e) => {
			let t = {
				entity: "e_entity",
				trigger: "e_trigger",
				state: "e_state",
				above: "e_above",
				below: "e_below",
				message: "e_message",
				style: "e_style",
				color: "e_color",
				icon: "e_icon",
				size: "e_size",
				tap_action: "e_tap",
				dismissible: "e_dismissible",
				auto_hide: "e_auto_hide",
				sound: "e_sound",
				sound_url: "e_sound_url",
				sound_volume: "e_sound_volume",
				popup_title: "e_popup_title",
				popup_solution: "e_solution",
				popup_navigate_path: "e_nav_path",
				popup_navigate_label: "e_nav_label",
				popup_snooze: "e_snooze",
				popup_more_info: "e_more_info"
			};
			return t[e.name] ? this._t(t[e.name]) : e.title ?? e.name;
		}, this._onChange = (e) => {
			e.stopPropagation();
			let t = e.detail.value, n = this._config, r = { ...n }, i = [
				"title",
				"solution",
				"navigate_path",
				"navigate_label",
				"snooze",
				"more_info"
			];
			for (let e of [
				"entity",
				"trigger",
				"state",
				"above",
				"below",
				"message",
				"style",
				"color",
				"icon",
				"size",
				"tap_action",
				"dismissible",
				"auto_hide",
				"sound",
				"sound_url",
				"sound_volume"
			]) {
				let n = t[e];
				n === void 0 || n === "" || Array.isArray(n) && n.length === 0 ? delete r[e] : r[e] = n;
			}
			let a = { ...n.popup ?? {} };
			for (let e of i) {
				let n = t[`popup_${e}`];
				if (e === "snooze") {
					let e = String(n ?? "").split(/[,\s]+/).filter(Boolean).map(Number).filter((e) => Number.isFinite(e) && e >= 0);
					e.length ? a.snooze = e : delete a.snooze;
				} else e === "more_info" ? n === !1 ? a.more_info = !1 : delete a.more_info : n === void 0 || n === "" ? delete a[e] : a[e] = n;
			}
			Object.keys(a).length ? r.popup = a : delete r.popup, r.trigger === "condition" && delete r.trigger, r.tap_action === "popup" && delete r.tap_action, r.dismissible === !0 && delete r.dismissible, r.size === "normal" && delete r.size, r.sound === !1 && delete r.sound, r.style === "error" && delete r.style, r.entity !== n.entity && this._adaptToEntity(r), r.state !== void 0 && (r.above !== void 0 || r.below !== void 0) && (t.state === n.state ? delete r.state : (delete r.above, delete r.below)), this._config = r, G(this, "config-changed", { config: r });
		}, this._trackCursor = (e) => {
			let t = e.composedPath()[0];
			!t || t.localName !== "input" && t.localName !== "textarea" || t.value === (this._config?.message ?? "") && t.selectionStart !== null && (this._sel = {
				start: t.selectionStart,
				end: t.selectionEnd ?? t.selectionStart
			});
		}, this._insertLabels = (e) => this._t({
			entity: "e_insert_entity",
			kind: "e_insert_what",
			attr: "e_insert_attr_name"
		}[e.name] ?? e.name), this._onInsertChange = (e) => {
			e.stopPropagation();
			let t = e.detail.value;
			this._insEntity = t.entity ?? "", this._insKind = t.kind ?? "state", this._insAttr = t.attr ?? "";
		}, this._doInsert = () => {
			if (!this._config || !this._insEntity || this._insKind === "attr" && !this._insAttr.trim()) return;
			let e = er(this._insEntity, this._insKind, this._insAttr), t = function(e, t, n, r) {
				let i = e.length, a = n === void 0 || n > i ? i : Math.max(0, n), o = r === void 0 || r > i ? a : Math.max(a, r);
				return {
					text: e.slice(0, a) + t + e.slice(o),
					cursor: a + t.length
				};
			}(this._config.message ?? "", e, this._sel?.start, this._sel?.end);
			this._sel = {
				start: t.cursor,
				end: t.cursor
			};
			let n = {
				...this._config,
				message: t.text
			};
			this._config = n, G(this, "config-changed", { config: n });
		}, this._insOpen = !1, this._insEntity = "", this._insKind = "state", this._insAttr = "";
	}
	setConfig(e) {
		this._config = e;
	}
	get _t() {
		return K(W(this.hass));
	}
	_conditionSchema() {
		let e = this._config, t = this._t;
		if ((e.trigger ?? "condition") === "change" && e.state === void 0) return [];
		let n = e.entity ? this.hass?.states[e.entity] : void 0, r = e.entity?.split(".")[0] ?? "";
		if (nr(n, e.entity ?? "")) {
			let e = n?.attributes.unit_of_measurement, t = { number: {
				mode: "box",
				step: "any",
				...e ? { unit_of_measurement: e } : {}
			} };
			return [{
				type: "grid",
				name: "",
				schema: [{
					name: "above",
					selector: t
				}, {
					name: "below",
					selector: t
				}]
			}];
		}
		return [{
			name: "state",
			selector: { state: {
				entity_id: e.entity || void 0,
				multiple: !tr.includes(r),
				extra_options: [{
					label: t("e_unavailable"),
					value: "unavailable"
				}, {
					label: t("e_unknown"),
					value: "unknown"
				}]
			} }
		}];
	}
	_schema() {
		let e = this._config, t = this._t, n = (e.trigger ?? "condition") === "change", r = (e, n) => ({
			value: e,
			label: t(n)
		}), i = (e) => ({ select: {
			mode: "dropdown",
			options: e
		} });
		return [
			{
				name: "entity",
				required: !0,
				selector: { entity: {} }
			},
			{
				name: "trigger",
				selector: i([r("condition", "e_trigger_condition"), r("change", "e_trigger_change")])
			},
			...this._conditionSchema(),
			{
				name: "message",
				helper: t("e_message_help"),
				selector: { text: { multiline: !1 } }
			},
			{
				type: "grid",
				name: "",
				schema: [{
					name: "style",
					selector: i([
						r("error", "e_style_error"),
						r("warning", "e_style_warning"),
						r("info", "e_style_info"),
						r("success", "e_style_success")
					])
				}, {
					name: "icon",
					selector: { icon: {} }
				}]
			},
			{
				name: "color",
				selector: { text: {} }
			},
			{
				name: "tap_action",
				selector: i([
					r("popup", "e_tap_popup"),
					r("more-info", "e_tap_more_info"),
					r("navigate", "e_tap_navigate"),
					r("none", "e_tap_none")
				])
			},
			{
				name: "dismissible",
				selector: { boolean: {} }
			},
			{
				type: "expandable",
				name: "",
				title: t("e_more"),
				schema: [
					{
						name: "size",
						selector: i([r("normal", "e_size_normal"), r("compact", "e_size_compact")])
					},
					{
						name: "popup_title",
						selector: { text: {} }
					},
					{
						name: "popup_solution",
						selector: { text: { multiline: !0 } }
					},
					{
						name: "popup_navigate_path",
						selector: { text: {} }
					},
					{
						name: "popup_navigate_label",
						selector: { text: {} }
					},
					{
						name: "popup_snooze",
						selector: { text: {} }
					},
					{
						name: "popup_more_info",
						selector: { boolean: {} }
					},
					...n ? [{
						name: "auto_hide",
						selector: { number: {
							min: 0,
							mode: "box",
							unit_of_measurement: "s"
						} }
					}] : [],
					{
						name: "sound",
						selector: { boolean: {} }
					},
					{
						name: "sound_url",
						selector: { text: {} }
					},
					{
						name: "sound_volume",
						selector: { number: {
							min: 0,
							max: 1,
							step: .05,
							mode: "slider"
						} }
					}
				]
			}
		];
	}
	_data() {
		let e = this._config, t = e.popup ?? {};
		return {
			...e,
			trigger: e.trigger ?? "condition",
			tap_action: e.tap_action ?? "popup",
			dismissible: e.dismissible !== !1,
			style: e.style ?? "error",
			size: e.size ?? "normal",
			popup_title: t.title ?? "",
			popup_solution: t.solution ?? "",
			popup_navigate_path: t.navigate_path ?? "",
			popup_navigate_label: t.navigate_label ?? "",
			popup_snooze: (t.snooze ?? [60, 120]).join(", "),
			popup_more_info: t.more_info !== !1,
			sound: e.sound === !0,
			sound_volume: e.sound_volume ?? .4
		};
	}
	_adaptToEntity(e) {
		let t = e.entity ? this.hass?.states[e.entity] : void 0, n = nr(t, e.entity ?? ""), r = e.entity?.split(".")[0] ?? "";
		delete e.above, delete e.below, delete e.state, t && !n && tr.includes(r) && (e.state = "on");
	}
	_insertSchema() {
		let e = this._t, t = (t, n) => ({
			value: t,
			label: e(n)
		});
		return [
			{
				name: "entity",
				selector: { entity: {} }
			},
			{
				name: "kind",
				selector: { select: {
					mode: "dropdown",
					options: [
						t("state", "e_insert_state"),
						t("value", "e_insert_value"),
						t("name", "e_insert_name"),
						t("attr", "e_insert_attr")
					]
				} }
			},
			...this._insKind === "attr" ? [{
				name: "attr",
				selector: { text: {} }
			}] : []
		];
	}
	_previewText() {
		let e = this._config, t = e.entity ? this.hass?.states[e.entity] : void 0, n = t?.attributes.friendly_name, r = typeof n == "string" ? n : e.entity ?? "";
		return e.message ? U(e.message, {
			entity: t,
			name: r,
			lookup: (e) => this.hass?.states[e]
		}) : "";
	}
	render() {
		if (!this._config || !this.hass) return M;
		let e = this._previewText();
		return A`
      <ha-form
        .hass=${this.hass}
        .data=${this._data()}
        .schema=${this._schema()}
        .computeLabel=${this._labels}
        @value-changed=${this._onChange}
        @focusout=${this._trackCursor}
        @keyup=${this._trackCursor}
        @click=${this._trackCursor}
      ></ha-form>
      ${e ? A`<div class="preview"><span class="plabel">${this._t("e_preview")}</span> ${e}</div>` : M}
      <button class="test" @click=${() => this._insOpen = !this._insOpen}>${this._t("e_insert")}</button>
      ${this._insOpen ? A`<div class="insert">
            <ha-form
              .hass=${this.hass}
              .data=${{
			entity: this._insEntity,
			kind: this._insKind,
			attr: this._insAttr
		}}
              .schema=${this._insertSchema()}
              .computeLabel=${this._insertLabels}
              @value-changed=${this._onInsertChange}
            ></ha-form>
            <button class="test" @click=${this._doInsert}>${this._t("e_insert_btn")}</button>
          </div>` : M}
      <button class="test" @click=${() => dn(this._config?.sound_url, this._config?.sound_volume ?? .4)}>
        ${this._t("e_test_sound")}
      </button>
    `;
	}
	static {
		this.styles = o`
    .preview {
      margin-top: 8px;
      padding: 8px 12px;
      border-radius: 8px;
      background: var(--secondary-background-color);
      color: var(--primary-text-color);
      overflow-wrap: anywhere;
    }
    .plabel {
      font-size: 0.75em;
      opacity: 0.7;
      margin-right: 6px;
      text-transform: uppercase;
    }
    .insert { margin-top: 8px; }
    .test {
      margin-top: 12px;
      min-height: 40px;
      padding: 0 16px;
      border-radius: 8px;
      border: 1px solid var(--divider-color);
      background: transparent;
      color: var(--primary-text-color);
      cursor: pointer;
      font: inherit;
    }
  `;
	}
};
customElements.get("zapny-simple-alert-card-editor") || customElements.define("zapny-simple-alert-card-editor", rr);
// src/edit-mode.ts
var q = /* @__PURE__ */ new Set(), J, Y = !1, X, Z;
function Q(e, t, n = 14) {
	if (n < 0) return;
	let r = e.querySelector(t);
	if (r) return r;
	let i = e.querySelectorAll("*");
	for (let e of i) {
		let r = e.shadowRoot;
		if (r) {
			let e = Q(r, t, n - 1);
			if (e) return e;
		}
	}
}
function ir(e = document) {
	var t;
	return X && X.isConnected || (X = Q(e, "hui-root")), X?.lovelace?.editMode ? !0 : (Z && Z.isConnected || (Z = Q(e, "hui-dialog-edit-card")), !!Z && ((t = Z)._params ? !0 : !!t.shadowRoot?.querySelector("ha-dialog, ha-wa-dialog")?.open));
}
function ar() {
	let e = ir(), t = !1;
	for (let n of q) {
		let r = n.deref();
		r ? (t = !0, e !== Y && r.setGlobalEdit(e)) : q.delete(n);
	}
	Y = e, !t && J && (clearInterval(J), J = void 0);
}
// src/zapny-simple-alert-card.ts
var or = {
	error: "#c62828",
	warning: "#c58a00",
	info: "#2f5fc4",
	success: "#2e7d32"
}, sr = [60, 120], $ = class extends B {
	static {
		this.properties = {
			_config: { state: !0 },
			_visible: { state: !0 },
			_error: { state: !0 },
			_fg: { state: !0 }
		};
	}
	get preview() {
		return this._preview;
	}
	set preview(e) {
		(e = !!e) !== this._preview && (this._preview = e, this._applyHidden(), this.requestUpdate());
	}
	get editMode() {
		return this._editMode;
	}
	set editMode(e) {
		(e = !!e) !== this._editMode && (this._editMode = e, this._applyHidden(), this.requestUpdate());
	}
	constructor() {
		super(), this._preview = !1, this._editMode = !1, this._domEdit = !1, this.connectedWhileHidden = !0, this._evaluated = !1, this._lastAppear = 0, this._dialogOpen = !1, this._lookup = (e) => this._hass?.states[e], this._refs = [], this._refStates = [], this._onKey = (e) => {
			e.target === e.currentTarget && (e.key === "Enter" || e.key === " ") && (e.preventDefault(), this._onTap());
		}, this._onClose = (e) => {
			e.stopPropagation();
			let t = this._config, n = (t.popup?.snooze ?? sr)[0] ?? 0;
			(t.trigger ?? "condition") === "change" ? this._engine?.dismiss() : this._engine?.snooze(n);
		}, this._onTap = () => {
			let e = this._config;
			if (e && !this._isPreview) switch (e.tap_action ?? "popup") {
				case "none": return;
				case "more-info":
					this._moreInfo();
					return;
				case "navigate":
					this._navigate(e.popup?.navigate_path);
					return;
				default: this._openDialog();
			}
		}, this._closeDialog = () => {
			this._dialogHost && (R(M, this._dialogHost.shadowRoot), this._dialogHost.remove(), this._dialogHost = void 0, this._dialogOpen = !1);
		}, this._visible = !1, this._fg = "#fff", queueMicrotask(() => {
			this._unwatchEdit = function(e) {
				let t = new WeakRef(e);
				return q.add(t), Y = ir(), e.setGlobalEdit(Y), J ||= setInterval(ar, 500), () => q.delete(t);
			}(this);
		});
	}
	static getConfigElement() {
		return document.createElement("zapny-simple-alert-card-editor");
	}
	static getStubConfig(e) {
		let t = e ? Object.keys(e.states) : [];
		return {
			type: "custom:zapny-simple-alert-card",
			entity: t.find((e) => e.startsWith("binary_sensor.")) ?? t[0] ?? "binary_sensor.example",
			message: "{name}: {state}",
			style: "warning"
		};
	}
	setConfig(e) {
		let t;
		try {
			t = dt(e);
		} catch (e) {
			let t = e instanceof V ? e.message : "invalid_config";
			throw this._error = K(W(this._hass))(t), this._config = void 0, this._engine?.destroy(), this._engine = void 0, Error(this._error);
		}
		this._error = void 0, this._config = t, this._engine?.destroy(), this._engine = new nn(t, this._storageKey(t), function() {
			let e = /* @__PURE__ */ new Map();
			return {
				get(t) {
					try {
						return localStorage.getItem(t);
					} catch {
						return e.get(t) ?? null;
					}
				},
				set(t, n) {
					try {
						localStorage.setItem(t, n);
					} catch {
						e.set(t, n);
					}
				},
				remove(t) {
					try {
						localStorage.removeItem(t);
					} catch {
						e.delete(t);
					}
					e.delete(t);
				}
			};
		}(), tn, () => this._onEngineChange()), this._refs = function(e) {
			let t = /* @__PURE__ */ new Set();
			for (let n of (e ?? "").matchAll(an)) {
				let e = rn.exec(n[1]);
				e && t.add(e[1].toLowerCase());
			}
			return [...t];
		}(t.message), this._refStates = [], this._evaluated = !1, this._hass && this._evaluate(), this._applyHidden();
	}
	set hass(e) {
		let t = W(this._hass);
		if (this._hass = e, !this._config || !this._engine) return;
		this._shown() || this._detectEdit();
		let n = e.states[this._config.entity];
		n === this._entity && this._evaluated ? (t !== W(e) || this._refsChanged(e)) && this.requestUpdate() : (this._entity = n, this._evaluate());
	}
	get hass() {
		return this._hass;
	}
	getCardSize() {
		return this._config?.size, 1;
	}
	getGridOptions() {
		return {
			columns: "full",
			rows: 1,
			min_rows: 1,
			max_rows: 1
		};
	}
	_storageKey(e) {
		return `simple-alert-card:${e.entity}:${function(e) {
			let t = 5381;
			for (let n = 0; n < e.length; n++) t = (t << 5) + t + e.charCodeAt(n) | 0;
			return (t >>> 0).toString(36);
		}(JSON.stringify([
			e.trigger,
			e.above,
			e.below,
			e.state,
			e.message
		]))}`;
	}
	_evaluate() {
		if (!this._engine || !this._config) return;
		let e = !this._evaluated;
		this._entity = this._hass?.states[this._config.entity], this._engine.update(this._entity), this._evaluated = !0, e && (this._lastAppear = this._engine.appearCount), this._visible = this._engine.visible, this._maybeSound(), this._applyHidden(), this.requestUpdate(), this._dialogOpen && this._renderDialog();
	}
	_onEngineChange() {
		this._visible = this._engine?.visible ?? !1, this._maybeSound(), this._applyHidden(), this._visible || this._closeDialog(), this.requestUpdate();
	}
	_maybeSound() {
		let e = this._engine;
		e && this._config && e.appearCount !== this._lastAppear && (this._lastAppear = e.appearCount, this._config.sound && !this._isPreview && e.visible && dn(this._config.sound_url, this._config.sound_volume ?? .4));
	}
	get _isPreview() {
		return this._preview || this._editMode || this._domEdit;
	}
	setGlobalEdit(e) {
		this._setDomEdit(e);
	}
	_setDomEdit(e) {
		e !== this._domEdit && (this._domEdit = e, this._applyHidden(), this.requestUpdate());
	}
	_detectEdit() {
		let e = this;
		for (let t = 0; e && t < 40; t++) {
			let t = e, n = t.localName;
			if (n === "hui-card-edit-mode" || n === "hui-card-options" || n === "hui-card-preview" || n === "hui-card" && t.preview) {
				this._setDomEdit(!0);
				return;
			}
			e = t.parentNode ?? e.host ?? null;
		}
	}
	_shown() {
		return this._isPreview || this._visible || !!this._error;
	}
	_applyHidden() {
		let e = this._shown();
		this.hidden !== !e && (this.toggleAttribute("hidden", !e), this.style.setProperty("display", e ? "" : "none"), G(this, "card-visibility-changed", { value: e }));
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._engine?.destroy(), this._closeDialog();
	}
	connectedCallback() {
		super.connectedCallback(), this._detectEdit(), this._config && this._hass && this._engine && this._evaluate();
	}
	updated() {
		let e = this.renderRoot.querySelector(".banner");
		if (e) {
			let t = function(e) {
				let t = e.match(/rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)/), n, r, i;
				if (t) [n, r, i] = [
					Number(t[1]),
					Number(t[2]),
					Number(t[3])
				];
				else {
					if (!(t = e.match(/color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/))) return "#fff";
					[n, r, i] = [
						Number(t[1]) * 255,
						Number(t[2]) * 255,
						Number(t[3]) * 255
					];
				}
				let a = (e) => {
					let t = e / 255;
					return t <= .03928 ? t / 12.92 : ((t + .055) / 1.055) ** 2.4;
				}, o = .2126 * a(n) + .7152 * a(r) + .0722 * a(i);
				return 1.05 / (o + .05) >= (o + .05) / .05 ? "#fff" : "#000";
			}(getComputedStyle(e).backgroundColor);
			t !== this._fg && (this._fg = t);
		}
	}
	get _t() {
		return K(W(this._hass));
	}
	_refsChanged(e) {
		let t = !1;
		return this._refs.forEach((n, r) => {
			let i = e.states[n];
			this._refStates[r] !== i && (this._refStates[r] = i, t = !0);
		}), t;
	}
	_name() {
		let e = this._entity?.attributes.friendly_name;
		return typeof e == "string" ? e : this._config?.entity ?? "";
	}
	_text() {
		let e = this._config;
		if (!e.message) {
			let e = U("{state}", {
				entity: this._entity,
				name: this._name()
			});
			return `${this._name()}: ${e}`;
		}
		return U(e.message, {
			entity: this._entity,
			name: this._name(),
			lookup: this._lookup
		});
	}
	_icon() {
		let e = this._config;
		if (e.icon) return e.icon;
		let t = this._entity?.attributes.icon;
		return typeof t == "string" ? t : void 0;
	}
	_bg() {
		let e = this._config;
		return e.color ?? or[e.style ?? "error"] ?? or.error;
	}
	render() {
		if (this._error) return A`<ha-card><div class="error">${this._error}</div></ha-card>`;
		let e = this._config;
		if (!e || !this._shown()) return M;
		let t = e.size === "compact", n = !this._entity, r = this._icon(), i = e.dismissible !== !1 && !this._isPreview, a = (e.tap_action ?? "popup") !== "none" && !this._isPreview;
		return A`
      <ha-card class=${t ? "compact" : ""}>
        <div
          class="banner"
          style="background:${this._bg()};color:${this._fg};--sac-fg:${this._fg}"
          role=${a ? "button" : "status"}
          tabindex=${a ? 0 : -1}
          @click=${this._onTap}
          @keydown=${this._onKey}
        >
          ${r ? A`<ha-icon class="icon" .icon=${r}></ha-icon>` : M}
          <span class="text" aria-live="polite">${n ? `${e.entity}: ${this._t("entity_missing")}` : this._text()}</span>
          ${this._isPreview && !this._visible ? A`<span class="badge">${this._t("preview")}</span>` : M}
          ${i ? A`<button class="close" aria-label=${this._t("close")} title=${this._t("close")} @click=${this._onClose}>
                <ha-icon .icon=${"mdi:close"}></ha-icon>
              </button>` : M}
        </div>
      </ha-card>
    `;
	}
	_moreInfo() {
		G(this, "hass-more-info", { entityId: this._config.entity });
	}
	_navigate(e) {
		e && (history.pushState(null, "", e), window.dispatchEvent(new Event("location-changed", {
			bubbles: !0,
			composed: !0
		})), this._closeDialog());
	}
	_openDialog() {
		if (this._dialogOpen) return;
		this._dialogOpen = !0;
		let e = document.createElement("div");
		e.attachShadow({ mode: "open" }), document.body.appendChild(e), this._dialogHost = e, this._renderDialog();
	}
	_renderDialog() {
		let e = this._dialogHost, t = this._config;
		if (!e || !t) return;
		let n = this._t, r = t.popup ?? {}, i = (t.trigger ?? "condition") === "change", a = (r.snooze ?? sr).filter((e) => typeof e == "number" && e >= 0), o = r.title ?? this._name(), s = A`
      <style>${cr}</style>
      <div class="scrim" @click=${(e) => e.target === e.currentTarget && this._closeDialog()} @keydown=${(e) => {
			e.key === "Escape" && this._closeDialog();
		}}>
        <div class="dialog" role="dialog" aria-modal="true" aria-label=${o}>
          <div class="head" style="background:${this._bg()};color:${this._fg}">
            <span class="title">${this._text()}</span>
          </div>
          <div class="body">
            ${r.title ? A`<div class="sub">${o}</div>` : M}
            ${r.solution ? A`<div class="label">${n("solution")}</div><div class="solution">${r.solution}</div>` : M}
          </div>
          <div class="actions">
            ${r.navigate_path ? A`<button class="btn" @click=${() => this._navigate(r.navigate_path)}>${r.navigate_label ?? n("open")}</button>` : M}
            ${r.more_info === !1 ? M : A`<button class="btn" @click=${() => {
			this._closeDialog(), this._moreInfo();
		}}>${n("details")}</button>`}
            ${i ? A`<button class="btn primary" @click=${() => {
			this._engine?.dismiss(), this._closeDialog();
		}}>${n("close")}</button>` : a.map((e) => A`<button class="btn primary" @click=${() => {
			this._engine?.snooze(e), this._closeDialog();
		}}>
                    ${e === 0 ? n("snooze_until_clear") : n("snooze_for", { t: function(e, t) {
			return t % 60 == 0 && t >= 60 ? e("hour", { n: t / 60 }) : e("min", { n: t });
		}(n, e) })}
                  </button>`)}
            <button class="btn" @click=${this._closeDialog}>${n("close")}</button>
          </div>
        </div>
      </div>
    `, c = !e.shadowRoot.querySelector(".dialog");
		R(s, e.shadowRoot), c && e.shadowRoot.querySelector(".btn.primary, .btn")?.focus();
	}
	static {
		this.styles = o`
    :host {
      display: block;
    }
    ha-card {
      background: none;
      border: none;
      box-shadow: none;
      overflow: hidden;
      animation: sac-in 0.25s ease-out;
    }
    @keyframes sac-in {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    @media (prefers-reduced-motion: reduce) {
      ha-card { animation: none; }
    }
    .banner {
      display: flex;
      align-items: center;
      gap: 8px;
      min-height: 48px;
      padding: 4px 8px 4px 16px;
      box-sizing: border-box;
      border-radius: var(--ha-card-border-radius, 12px);
      cursor: pointer;
      font-size: 1.2rem;
      font-weight: 600;
      line-height: 1.25;
    }
    .banner:focus-visible {
      outline: 2px solid var(--sac-fg);
      outline-offset: -4px;
    }
    .banner[role="status"] { cursor: default; }
    .compact .banner {
      min-height: 32px;
      font-size: 0.8rem;
      font-weight: 500;
      padding: 0 4px 0 12px;
    }
    .text {
      flex: 1;
      text-align: center;
      overflow-wrap: anywhere;
    }
    .icon { --mdc-icon-size: 24px; flex: none; }
    .compact .icon { --mdc-icon-size: 16px; }
    .close {
      flex: none;
      width: 44px;
      height: 44px;
      margin: -4px 0;
      border: none;
      border-radius: 50%;
      background: transparent;
      color: inherit;
      cursor: pointer;
      opacity: 0.75;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .compact .close { width: 32px; height: 32px; margin: 0; }
    .close:hover, .close:focus-visible { opacity: 1; background: rgba(128, 128, 128, 0.25); }
    .error {
      padding: 12px 16px;
      color: var(--error-color, #db4437);
    }
  `;
	}
}, cr = "\n  :host, .scrim {\n    --zapny-accent: var(--zapny-theme-accent, #FFB400); /* Zapny brand amber */\n    --zapny-on-accent: #0F1B2D; /* Zapny navy: always the text colour on amber */\n    --zapny-radius: var(--ha-card-border-radius, 12px);\n    --zapny-radius-s: 8px;\n    --zapny-border: var(--divider-color, #ccc);\n    --zapny-text: var(--primary-text-color, #212121);\n    --zapny-text-2: var(--secondary-text-color, #727272);\n  }\n  .badge { flex: none; font-size: 0.7em; opacity: 0.8; border: 1px solid currentColor; border-radius: 4px; padding: 0 6px; text-transform: uppercase; letter-spacing: 0.04em; }\n  .scrim { position: fixed; inset: 0; z-index: 9999; display: flex; align-items: center; justify-content: center;\n    background: rgba(0,0,0,0.5); padding: 16px; box-sizing: border-box; font-family: var(--paper-font-body1_-_font-family, Roboto, sans-serif);\n    animation: zapny-in 0.2s ease-out; }\n  @keyframes zapny-in { from { opacity: 0; } to { opacity: 1; } }\n  @media (prefers-reduced-motion: reduce) { .scrim { animation: none; } }\n  .dialog { width: min(420px, 100%); max-height: 90vh; overflow: auto; border-radius: var(--zapny-radius);\n    background: var(--card-background-color, #fff); color: var(--zapny-text); box-shadow: 0 8px 32px rgba(0,0,0,0.4); }\n  .head { padding: 16px; font-size: 1.15rem; font-weight: 600; text-align: center; overflow-wrap: anywhere; }\n  .body { padding: 12px 16px 0; }\n  .sub { color: var(--zapny-text-2); margin-bottom: 8px; }\n  .label { font-weight: 600; margin: 4px 0; }\n  .solution { white-space: pre-wrap; overflow-wrap: anywhere; line-height: 1.4; }\n  .actions { display: flex; flex-direction: column; gap: 8px; padding: 16px; }\n  .btn { min-height: 44px; padding: 8px 16px; border-radius: var(--zapny-radius-s); cursor: pointer; font: inherit; font-weight: 500;\n    border: 1px solid var(--zapny-border); background: transparent; color: var(--zapny-text); }\n  .btn.primary { background: var(--zapny-accent); border-color: transparent; color: var(--zapny-on-accent); }\n  .btn:focus-visible { outline: 2px solid var(--zapny-accent); outline-offset: 2px; }\n";
customElements.get("zapny-simple-alert-card") || customElements.define("zapny-simple-alert-card", $);
var lr = class extends $ {}, ur = class extends rr {};
customElements.get("simple-alert-card") || customElements.define("simple-alert-card", lr), customElements.get("simple-alert-card-editor") || customElements.define("simple-alert-card-editor", ur), window.customCards = window.customCards || [], window.customCards.some((e) => e.type === "zapny-simple-alert-card") || window.customCards.push({
	type: "zapny-simple-alert-card",
	name: "Zapny Simple Alert Card",
	description: "One-line alert banner with popup, snooze and optional sound.",
	preview: !1,
	documentationURL: "https://github.com/zapny-ha/zapny-simple-alert-card"
});
export { $ as ZapnySimpleAlertCard };
