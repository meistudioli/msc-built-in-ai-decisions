import { _wcl } from 'https://unpkg.com/msc-built-in-ai-prompt/mjs/common-lib.js';
import { _wccss } from 'https://unpkg.com/msc-built-in-ai-prompt/mjs/common-css.js';

const defaults = {};
const booleanAttrs = []; // booleanAttrs default should be false
const objectAttrs = [];
const customEvents = {
  ready: 'msc-built-in-ai-decisions-ready',
  progress: 'msc-built-in-ai-decisions-download-progress'
};
const supported = !!window.DecisionModel;

const template = document.createElement('template');
template.innerHTML = `
<style>
${_wccss}

:host {
  --display: none;

  position: relative;
  inline-size: fit-content;
  display: var(--display);
}

:host([data-status]:not([data-status=unsupported],[data-status=available],[data-status=unavailable])) {
  --display: block;
}

.main {
  inline-size: fit-content;
  block-size: fit-content;
}
</style>

<div class="main" ontouchstart="">
  <slot></slot>
</div>
`;

export class MscBuiltInAiDecisions extends HTMLElement {
  #data;
  #nodes;
  #config;
  #resolveReady;

  constructor(config) {
    super();

    // template
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(template.content.cloneNode(true));

    // data
    this.#data = {
      controller: '',
      model: ''
    };

    // nodes
    this.#nodes = {
      slot: this.shadowRoot.querySelector('slot')
    };

    // config
    this.#config = {
      ...defaults,
      ...config // new MscBuiltInAiDecisions(config)
    };

    // evts
    this._onClick = this._onClick.bind(this);

    this.ready = new Promise((resolve) => {
      this.#resolveReady = resolve;
    });
  }

  async connectedCallback() {
    this.#data.controller.abort?.();
    this.#data.controller = new AbortController();
    const { signal } = this.#data.controller;
    
    const { config, error } = await _wcl.getWCConfig(this);

    if (signal.aborted) {
      return;
    }

    if (error) {
      console.warn(`${_wcl.classToTagName(this.constructor.name)}: ${error}`);
      this.#resolveReady?.(undefined);
      this.remove();
      return;
    } else {
      this.#config = {
        ...this.#config,
        ...config
      };
    }

    // upgradeProperty
    Object.keys(defaults).forEach((key) => this.#upgradeProperty(key));

    // evts
    this.#nodes.slot.addEventListener('click', this._onClick, { signal });
  
    // init
    await this.#statusCheck();
    if (signal.aborted) {
      return;
    }
    this.#resolveReady?.(this.status);

    if (this.status === 'available') {
      this.#fireEvent(customEvents.ready);
    }
  }

  disconnectedCallback() {
    this.#resolveReady?.(undefined);
    this.#data.controller.abort?.();
    this.destroy();
  }

  static get observedAttributes() {
    return Object.keys(defaults); // MscBuiltInAiDecisions.observedAttributes
  }

  static get supportedEvents() {
    return Object.keys(customEvents).map(
      (key) => {
        return customEvents[key];
      }
    );
  }

  #upgradeProperty(prop) {
    let value;

    if (MscBuiltInAiDecisions.observedAttributes.includes(prop)) {
      if (Object.prototype.hasOwnProperty.call(this, prop)) {
        value = this[prop];
        delete this[prop];
      } else {
        if (booleanAttrs.includes(prop)) {
          value = (this.hasAttribute(prop) || this.#config[prop]) ? true : false;
        } else if (objectAttrs.includes(prop)) {
          value = this.hasAttribute(prop) ? this.getAttribute(prop) : JSON.stringify(this.#config[prop]);
        } else {
          value = this.hasAttribute(prop) ? this.getAttribute(prop) : this.#config[prop];
        }
      }

      this[prop] = value;
    }
  }

  async #statusCheck() {
    const status = !supported
      ? 'unsupported'
      : await window.DecisionModel.availability();

    this.#setStatus(status);
  }

  get status() {
    return this.#config.status;
  }

  #fireEvent(evtName, detail) {
    this.dispatchEvent(new CustomEvent(evtName,
      {
        bubbles: true,
        composed: true,
        ...(detail && { detail })
      }
    ));
  }

  #setStatus(status) {
    this.#config.status = status;
    this.dataset.status = status;
  }

  async #progress(evt) {
    const { loaded, total = 1 } = evt;
    const progress = Math.floor((loaded / total) * 100);

    if (progress === 100) {
      if (this.status === 'available') {
        return;
      }

      this.toggleAttribute('data-progress', false);
      await this.#statusCheck();
      this.#fireEvent(customEvents.ready);
    } else {
      this.#setStatus('downloading');
      this.dataset.progress = progress;
      this.#fireEvent(customEvents.progress, { progress });
    }
  }

  async _onClick() {
    if (['downloading', 'unavailable', 'unsupported'].includes(this.status)) {
      return;
    }

    await this.#statusCheck();

    if (this.status === 'downloadable') {
      await this.create();
    }
  }

  destroy() {
    this.#data.model?.destroy?.();
    this.#data.model = null;
  }

  async create(schema = {}) {
    if (['unavailable', 'unsupported'].includes(this.status)) {
      throw new Error(`The current browser does not support the Built-in AI Decisions API.`);
    }

    this.destroy();

    try {
      const model = await window.DecisionModel.create({
        ...schema,
        monitor: (m) => {
          m.addEventListener('downloadprogress', (evt) => {
            this.#progress(evt);
          });
        },
      });

      this.#data.model = model;
    } catch (err) {
      this.toggleAttribute('data-progress', false);
      await this.#statusCheck();
      throw err;
    }
  }

  async decide(query = '', option = {}) {
    if (['unavailable', 'unsupported'].includes(this.status)) {
      throw new Error(`The current browser does not support the Built-in AI Decisions API.`);
    }

    if (!this.#data.model?.decide) {
      throw new Error(`Please call create() to setup schema.`);
    }

    return this.#data.model.decide(query, option);
  }
}

// define web component
const S = _wcl.supports();
const T = _wcl.classToTagName('MscBuiltInAiDecisions');
if (S.customElements && S.shadowDOM && S.template && !window.customElements.get(T)) {
  window.customElements.define(_wcl.classToTagName('MscBuiltInAiDecisions'), MscBuiltInAiDecisions);
}