# msc-built-in-ai-decisions

[![DeepScan grade](https://deepscan.io/api/teams/16372/projects/32922/branches/1116776/badge/grade.svg)](https://deepscan.io/dashboard#view=project&tid=16372&pid=32922&bid=1116776)

&lt;msc-built-in-ai-decisions /> is a web component based on [Chrome Built-in AI Decisions API](https://github.com/explainers-by-googlers/decisions-api). Web developers could use &lt;msc-built-in-ai-decisions /> to connect with local LLM and provide vivid features.

&lt;msc-built-in-ai-decisions /> is a non-UI component. But it will provide current status in data-status. That means web developers have maximum creation to build UI throuth this information.

## Basic Usage

&lt;msc-built-in-ai-decisions /> is a web component. All we need to do is put the required script into your HTML document. Then follow &lt;msc-built-in-ai-decisions />'s html structure and everything will be all set.

- Required Script

  ```html
  <script
    type="module"
    src="https://unpkg.com/msc-built-in-ai-decisions/mjs/wc-msc-built-in-ai-decisions.js">        
  </script>
  ```

- Structure

  Put &lt;msc-built-in-ai-decisions /> into HTML document. It will have different functions and looks with attribute mutation.

  ```html
  <msc-built-in-ai-decisions>
    <!-- style by yourself -->
    <button type="button">
      Try AI features
    </button>
  </msc-built-in-ai-decisions>
  ```

There will be serverial status to indicate Built-in AI status. Check `msc-built-in-ai-prompt[data-status]` out.

- `available`：AI ready to use.
- `downloadable`：Need to download LLM first (browser supported).
- `downloading`：LLM downloading (browser supported).
- `unsupported`：current browser doesn't support Built-in AI.
- `unavailable`：current browser doesn't support Built-in AI.

Once &lt;msc-built-in-ai-decisions /> in status: downloading, &lt;msc-built-in-ai-decisions /> will show download progress in attribute `data-progress`.

Such as:

```html
<msc-built-in-ai-decisions
  data-status="downloading"
  data-progress="45"
>
  <button type="button">
    Try AI features
  </button>
</msc-built-in-ai-decisions>
```

## JavaScript Instantiation

&lt;msc-built-in-ai-decisions /> could also use JavaScript to create DOM element. Here comes some examples.

```html
<script type="module">
import { MscBuiltInAiDecisions } from 'https://unpkg.com/msc-built-in-ai-decisions/mjs/wc-msc-built-in-ai-decisions.js';

const buttonTemplate = document.querySelector('.my-button-template');

// use DOM api
const nodeA = document.createElement('msc-built-in-ai-decisions');
document.body.appendChild(nodeA);
nodeA.appendChild(buttonTemplate.content.cloneNode(true));

// new instance with Class
const nodeB = new MscBuiltInAiDecisions();
document.body.appendChild(nodeB);
nodeB.appendChild(buttonTemplate.content.cloneNode(true));
</script>
```

## Use &lt;msc-built-in-ai-decisions />

&lt;msc-built-in-ai-decisions /> provide same method as Chrome Built-in AI Decisions API. That means web developers need to call `create()` to create session before `decide()`.

```html
<script type="module">
await customElements.whenDefined('msc-built-in-ai-decisions');

const builtInAiDecisions = document.querySelector('msc-built-in-ai-decisions');
const builtInAiDecisionsClass = customElements.get('msc-built-in-ai-decisions');
const { supportedEvents } = builtInAiDecisionsClass;
const schema = {
  expectedInputs: [{ type: "text", languages: ["en"] }],
  questions: [
    {
      id: "pet_friendly",
      type: "boolean",
      prompt: "Does the traveler require pet-friendly accommodations?"
    },
    {
      id: "property_type",
      type: "choice",
      prompt: "Which property type best matches the traveler's request?",
      options: [
        { label: "hotel", description: "Standard hotel, resort, or boutique inn" },
        { label: "rental", description: "Entire apartment, house, or cabin rental" },
        { label: "hostel", description: "Shared dormitory or budget hostel" },
        { label: "any", description: "No specific property type mentioned" }
      ]
    },
    {
      id: "price_tier",
      type: "score",
      prompt: "Rate the target price tier from 0 (budget) to 3 (luxury).",
      options: [
        { label: "0", description: "Budget or inexpensive stay" },
        { label: "1", description: "Moderate or mid-range price" },
        { label: "2", description: "Upscale or premium property" },
        { label: "3", description: "Luxury or five-star resort" }
      ]
    }
  ]
};
const query = "dog-friendly hotel downtown that won't break the bank";

// wait until ready
await builtInAiDecisions.ready;

if (builtInAiDecisions.status === 'available') {
  performance.mark('decisions-started');

  await builtInAiDecisions.create(schema);
  const result = await builtInAiDecisions.decide(query);

  performance.mark('decisions-ended');
  const measure = performance.measure('decisions-duration', 'decisions-started', 'decisions-ended');
  console.log('measure', measure.duration);

  console.log(result);
}
</script>
```

## Property
| Property Name | Type | Description |
| ----------- | ----------- | ----------- |
| status | String | Getter current status. (`available`、`downloadable`、`downloading`、`unsupported`、`unavailable`) |

## Mathods
| Mathod Signature | Description |
| ----------- | ----------- |
| create(schema = {}) | Create session. |
| decide(query = '') | Go decide. |
| destroy() | Destroy current session. |

※ The above methods are all async.

## Events
| Event Signature | Description |
| ----------- | ----------- |
| msc-built-in-ai-decisions-ready | Fired when LLM download done. |
| msc-built-in-ai-decisions-download-progress | Fired when LLM downloading. Developers could gather result information through `event.detail`. |

## Reference
- [Built-in AI Decisions API](https://github.com/explainers-by-googlers/decisions-api)
