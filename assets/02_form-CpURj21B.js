import{$ as e,at as t,bt as n,ct as r,it as i,rt as a,xt as o,yt as s}from"./index-D2RTi8rf.js";var c=document.createElement(`pre`);c.className=`language-tsx`,c.innerHTML=`
<span class="token keyword">import</span> <span class="token punctuation">{</span> EmailModel <span class="token punctuation">}</span> <span class="token keyword">from</span> <span class="token string">"@toad/appkit/EmailModel"</span>
<span class="token keyword">import</span> <span class="token punctuation">{</span> NumberModel <span class="token punctuation">}</span> <span class="token keyword">from</span> <span class="token string">"@toad/appkit/NumberModel"</span>
<span class="token keyword">import</span> <span class="token punctuation">{</span> TextModel <span class="token punctuation">}</span> <span class="token keyword">from</span> <span class="token string">"@toad/appkit/TextModel"</span>
<span class="token keyword">import</span> <span class="token punctuation">{</span> Form <span class="token punctuation">}</span> <span class="token keyword">from</span> <span class="token string">"@toad/viewkit/Form"</span>
<span class="token keyword">import</span> <span class="token punctuation">{</span> FormText <span class="token punctuation">}</span> <span class="token keyword">from</span> <span class="token string">"@toad/viewkit/FormText"</span>

<span class="token comment">//</span>
<span class="token comment">// APPLICATION LAYER</span>
<span class="token comment">//</span>

<span class="token keyword">const</span> nameModel <span class="token operator">=</span> <span class="token keyword">new</span> <span class="token class-name">TextModel</span><span class="token punctuation">(</span><span class="token string">""</span><span class="token punctuation">,</span> <span class="token punctuation">{</span>
    label<span class="token operator">:</span> <span class="token string">"The Name of Your Avatar"</span><span class="token punctuation">,</span>
    description<span class="token operator">:</span> <span class="token template-string"><span class="token template-punctuation string">\`</span><span class="token string">An avatar is a computer-enhanced doppelganger; a
computer-generated image that takes your place in a three-dimensional online
encounter.</span><span class="token template-punctuation string">\`</span></span><span class="token punctuation">,</span>
<span class="token punctuation">}</span><span class="token punctuation">)</span>

<span class="token keyword">const</span> mailModel <span class="token operator">=</span> <span class="token keyword">new</span> <span class="token class-name">EmailModel</span><span class="token punctuation">(</span><span class="token string">""</span><span class="token punctuation">,</span> <span class="token punctuation">{</span>
    label<span class="token operator">:</span> <span class="token string">"Email address"</span><span class="token punctuation">,</span>
    description<span class="token operator">:</span> <span class="token template-string"><span class="token template-punctuation string">\`</span><span class="token string">Contains a locally interpreted string followed by the
at-sign character ("@", ASCII value 64) followed by an Internet domain. The
locally interpreted string is either a quoted-string or a dot-atom.  If the
string can be represented as a dot-atom (that is, it contains no characters
other than atext characters or "." surrounded by atext characters), then the
dot-atom form SHOULD be used and the quoted-string form SHOULD NOT be used.
Comments and folding white space SHOULD NOT be used around the "@" in the addr-spec.</span><span class="token template-punctuation string">\`</span></span><span class="token punctuation">,</span>
<span class="token punctuation">}</span><span class="token punctuation">)</span>

<span class="token keyword">const</span> birthModel <span class="token operator">=</span> <span class="token keyword">new</span> <span class="token class-name">NumberModel</span><span class="token punctuation">(</span><span class="token number">1970</span><span class="token punctuation">,</span> <span class="token punctuation">{</span>
    min<span class="token operator">:</span> <span class="token number">1900</span><span class="token punctuation">,</span>
    max<span class="token operator">:</span> <span class="token number">2025</span><span class="token punctuation">,</span>
    label<span class="token operator">:</span> <span class="token string">"Year of Birth"</span><span class="token punctuation">,</span>
    description<span class="token operator">:</span> <span class="token template-string"><span class="token template-punctuation string">\`</span><span class="token string">Unlikely and invalid entries should result in an error message.</span><span class="token template-punctuation string">\`</span></span><span class="token punctuation">,</span>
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
            </span><span class="token tag"><span class="token tag"><span class="token punctuation">&lt;</span><span class="token class-name">FormText</span></span> <span class="token attr-name">model</span><span class="token script language-javascript"><span class="token script-punctuation punctuation">=</span><span class="token punctuation">{</span>birthModel<span class="token punctuation">}</span></span> <span class="token punctuation">/></span></span><span class="token plain-text">
        </span><span class="token tag"><span class="token tag"><span class="token punctuation">&lt;/</span><span class="token class-name">Form</span></span><span class="token punctuation">></span></span><span class="token plain-text">

        </span><span class="token tag"><span class="token tag"><span class="token punctuation">&lt;</span>h5</span><span class="token punctuation">></span></span><span class="token plain-text">Narrow</span><span class="token tag"><span class="token tag"><span class="token punctuation">&lt;/</span>h5</span><span class="token punctuation">></span></span><span class="token plain-text">

        </span><span class="token tag"><span class="token tag"><span class="token punctuation">&lt;</span><span class="token class-name">Form</span></span> <span class="token attr-name">variant</span><span class="token attr-value"><span class="token punctuation attr-equals">=</span><span class="token punctuation">"</span>narrow<span class="token punctuation">"</span></span><span class="token punctuation">></span></span><span class="token plain-text">
            </span><span class="token tag"><span class="token tag"><span class="token punctuation">&lt;</span><span class="token class-name">FormText</span></span> <span class="token attr-name">model</span><span class="token script language-javascript"><span class="token script-punctuation punctuation">=</span><span class="token punctuation">{</span>nameModel<span class="token punctuation">}</span></span> <span class="token punctuation">/></span></span><span class="token plain-text">
            </span><span class="token tag"><span class="token tag"><span class="token punctuation">&lt;</span><span class="token class-name">FormText</span></span> <span class="token attr-name">model</span><span class="token script language-javascript"><span class="token script-punctuation punctuation">=</span><span class="token punctuation">{</span>mailModel<span class="token punctuation">}</span></span> <span class="token punctuation">/></span></span><span class="token plain-text">
            </span><span class="token tag"><span class="token tag"><span class="token punctuation">&lt;</span><span class="token class-name">FormText</span></span> <span class="token attr-name">model</span><span class="token script language-javascript"><span class="token script-punctuation punctuation">=</span><span class="token punctuation">{</span>birthModel<span class="token punctuation">}</span></span> <span class="token punctuation">/></span></span><span class="token plain-text">
        </span><span class="token tag"><span class="token tag"><span class="token punctuation">&lt;/</span><span class="token class-name">Form</span></span><span class="token punctuation">></span></span><span class="token tag"><span class="token tag"><span class="token punctuation">&lt;/</span></span><span class="token punctuation">></span></span>
<span class="token punctuation">)</span>
`;var l=new r(``,{label:`The Name of Your Avatar`,description:`An avatar is a computer-enhanced doppelganger; a
computer-generated image that takes your place in a three-dimensional online
encounter.`}),u=new t(``,{label:`Email address`,description:`Contains a locally interpreted string followed by the
at-sign character ("@", ASCII value 64) followed by an Internet domain. The
locally interpreted string is either a quoted-string or a dot-atom.  If the
string can be represented as a dot-atom (that is, it contains no characters
other than atext characters or "." surrounded by atext characters), then the
dot-atom form SHOULD be used and the quoted-string form SHOULD NOT be used.
Comments and folding white space SHOULD NOT be used around the "@" in the addr-spec.`}),d=new i(1970,{min:1900,max:2025,label:`Year of Birth`,description:`Unlikely and invalid entries should result in an error message.`}),f=()=>o(s,{children:[n(`h3`,{children:`Form`}),n(`div`,{class:`section`,children:n(`p`,{children:`Forms arrange larger groups of input fields and also make use of the additional label and description information on the model.`})}),o(a,{children:[n(e,{model:l}),n(e,{model:u}),n(e,{model:d})]}),n(`h5`,{children:`Narrow`}),o(a,{variant:`narrow`,children:[n(e,{model:l}),n(e,{model:u}),n(e,{model:d})]}),c]});export{f as default};