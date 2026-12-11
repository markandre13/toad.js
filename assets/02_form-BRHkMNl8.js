import{Q as e,bt as t,ft as n,nt as r,pt as i,rt as a,ut as o,xt as s,yt as c}from"./index-Ccv6g7CV.js";var l=document.createElement(`pre`);l.className=`language-tsx`,l.innerHTML=`
<span class="token keyword">import</span> <span class="token punctuation">{</span> EmailModel <span class="token punctuation">}</span> <span class="token keyword">from</span> <span class="token string">"@toad/appkit/EmailModel"</span>
<span class="token keyword">import</span> <span class="token punctuation">{</span> NumberModel <span class="token punctuation">}</span> <span class="token keyword">from</span> <span class="token string">"@toad/appkit/NumberModel"</span>
<span class="token keyword">import</span> <span class="token punctuation">{</span> PlainDateModel <span class="token punctuation">}</span> <span class="token keyword">from</span> <span class="token string">"@toad/appkit/PlainDateModel"</span>
<span class="token keyword">import</span> <span class="token punctuation">{</span> TextModel <span class="token punctuation">}</span> <span class="token keyword">from</span> <span class="token string">"@toad/appkit/TextModel"</span>
<span class="token keyword">import</span> <span class="token punctuation">{</span> <span class="token constant">VALUE_UNKNOWN</span> <span class="token punctuation">}</span> <span class="token keyword">from</span> <span class="token string">"@toad/appkit/ValueModel"</span>
<span class="token keyword">import</span> <span class="token punctuation">{</span> DatePicker <span class="token punctuation">}</span> <span class="token keyword">from</span> <span class="token string">"@toad/viewkit/DatePicker"</span>
<span class="token keyword">import</span> <span class="token punctuation">{</span> Form <span class="token punctuation">}</span> <span class="token keyword">from</span> <span class="token string">"@toad/viewkit/Form"</span>
<span class="token keyword">import</span> <span class="token punctuation">{</span> FormDatePicker <span class="token punctuation">}</span> <span class="token keyword">from</span> <span class="token string">"@toad/viewkit/FormDatePicker"</span>
<span class="token keyword">import</span> <span class="token punctuation">{</span> FormText <span class="token punctuation">}</span> <span class="token keyword">from</span> <span class="token string">"@toad/viewkit/FormText"</span>

<span class="token comment">//</span>
<span class="token comment">// APPLICATION LAYER</span>
<span class="token comment">//</span>

<span class="token keyword">const</span> nameModel <span class="token operator">=</span> <span class="token keyword">new</span> <span class="token class-name">TextModel</span><span class="token punctuation">(</span><span class="token string">""</span><span class="token punctuation">,</span> <span class="token punctuation">{</span>
    label<span class="token operator">:</span> <span class="token string">"Account Name"</span><span class="token punctuation">,</span>
    description<span class="token operator">:</span> <span class="token template-string"><span class="token template-punctuation string">\`</span><span class="token string">The name by which other users will see you.</span><span class="token template-punctuation string">\`</span></span><span class="token punctuation">,</span>
<span class="token punctuation">}</span><span class="token punctuation">)</span>

<span class="token keyword">const</span> mailModel <span class="token operator">=</span> <span class="token keyword">new</span> <span class="token class-name">EmailModel</span><span class="token punctuation">(</span><span class="token string">""</span><span class="token punctuation">,</span> <span class="token punctuation">{</span>
    label<span class="token operator">:</span> <span class="token string">"Email address"</span><span class="token punctuation">,</span>
    placeholder<span class="token operator">:</span> <span class="token string">"you@provider.com"</span><span class="token punctuation">,</span>
    description<span class="token operator">:</span> <span class="token template-string"><span class="token template-punctuation string">\`</span><span class="token string">To identify you set and reset your password.</span><span class="token template-punctuation string">\`</span></span><span class="token punctuation">,</span>
<span class="token punctuation">}</span><span class="token punctuation">)</span>

<span class="token keyword">const</span> birthModel <span class="token operator">=</span> <span class="token keyword">new</span> <span class="token class-name">PlainDateModel</span><span class="token punctuation">(</span><span class="token keyword">undefined</span><span class="token punctuation">,</span> <span class="token punctuation">{</span>
    label<span class="token operator">:</span> <span class="token string">"Year of Birth"</span><span class="token punctuation">,</span>
    description<span class="token operator">:</span> <span class="token template-string"><span class="token template-punctuation string">\`</span><span class="token string">Just for legal reasons.</span><span class="token template-punctuation string">\`</span></span><span class="token punctuation">,</span>
<span class="token punctuation">}</span><span class="token punctuation">)</span>

<span class="token comment">//</span>
<span class="token comment">// VIEW LAYER</span>
<span class="token comment">//</span>

<span class="token keyword">export</span> <span class="token keyword">default</span> <span class="token punctuation">(</span><span class="token punctuation">)</span> <span class="token operator">=></span> <span class="token punctuation">(</span>
    <span class="token tag"><span class="token tag"><span class="token punctuation">&lt;</span></span><span class="token punctuation">></span></span><span class="token plain-text">
        </span><span class="token tag"><span class="token tag"><span class="token punctuation">&lt;</span>h3</span><span class="token punctuation">></span></span><span class="token plain-text">Form</span><span class="token tag"><span class="token tag"><span class="token punctuation">&lt;/</span>h3</span><span class="token punctuation">></span></span><span class="token plain-text">
        </span><span class="token tag"><span class="token tag"><span class="token punctuation">&lt;</span>div</span> <span class="token attr-name">class</span><span class="token attr-value"><span class="token punctuation attr-equals">=</span><span class="token punctuation">"</span>section<span class="token punctuation">"</span></span><span class="token punctuation">></span></span><span class="token plain-text">
            </span><span class="token tag"><span class="token tag"><span class="token punctuation">&lt;</span>p</span><span class="token punctuation">></span></span><span class="token plain-text">
                Forms arrange larger groups of input fields and also make use of the additional label and description
                information on the model.
            </span><span class="token tag"><span class="token tag"><span class="token punctuation">&lt;/</span>p</span><span class="token punctuation">></span></span><span class="token plain-text">
        </span><span class="token tag"><span class="token tag"><span class="token punctuation">&lt;/</span>div</span><span class="token punctuation">></span></span><span class="token plain-text">

        </span><span class="token tag"><span class="token tag"><span class="token punctuation">&lt;</span><span class="token class-name">Form</span></span><span class="token punctuation">></span></span><span class="token plain-text">
            </span><span class="token tag"><span class="token tag"><span class="token punctuation">&lt;</span><span class="token class-name">FormText</span></span> <span class="token attr-name">model</span><span class="token script language-javascript"><span class="token script-punctuation punctuation">=</span><span class="token punctuation">{</span>nameModel<span class="token punctuation">}</span></span> <span class="token punctuation">/></span></span><span class="token plain-text">
            </span><span class="token tag"><span class="token tag"><span class="token punctuation">&lt;</span><span class="token class-name">FormText</span></span> <span class="token attr-name">model</span><span class="token script language-javascript"><span class="token script-punctuation punctuation">=</span><span class="token punctuation">{</span>mailModel<span class="token punctuation">}</span></span> <span class="token punctuation">/></span></span><span class="token plain-text">
            </span><span class="token tag"><span class="token tag"><span class="token punctuation">&lt;</span><span class="token class-name">FormDatePicker</span></span> <span class="token attr-name">model</span><span class="token script language-javascript"><span class="token script-punctuation punctuation">=</span><span class="token punctuation">{</span>birthModel<span class="token punctuation">}</span></span> <span class="token punctuation">/></span></span><span class="token plain-text">
        </span><span class="token tag"><span class="token tag"><span class="token punctuation">&lt;/</span><span class="token class-name">Form</span></span><span class="token punctuation">></span></span><span class="token tag"><span class="token tag"><span class="token punctuation">&lt;/</span></span><span class="token punctuation">></span></span>
<span class="token punctuation">)</span>
`;var u=new i(``,{label:`Account Name`,description:`The name by which other users will see you.`}),d=new n(``,{label:`Email address`,placeholder:`you@provider.com`,description:`To identify you set and reset your password.`}),f=new o(void 0,{label:`Year of Birth`,description:`Just for legal reasons.`}),p=()=>s(c,{children:[t(`h3`,{children:`Form`}),t(`div`,{class:`section`,children:t(`p`,{children:`Forms arrange larger groups of input fields and also make use of the additional label and description information on the model.`})}),s(a,{children:[t(e,{model:u}),t(e,{model:d}),t(r,{model:f})]}),l]});export{p as default};