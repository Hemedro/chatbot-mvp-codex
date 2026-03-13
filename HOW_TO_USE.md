# How To Use

This file explains how a customer should use the dashboard, upload RAG documents, and get the best results from the floating AI chat widget.

## What This Product Does

After you create an account, you get:

- a floating AI chat widget you can embed on your website
- a private customer dashboard
- customer-specific RAG documents
- customer-specific chat history
- customer-specific token usage reporting
- visibility into which uploaded document was used for a reply

Your website visitors talk to the widget, and the backend answers using:

- your uploaded knowledge documents
- your customer key and widget ID
- the shared OpenRouter connection managed by the platform backend

## Basic Flow

1. Create your customer account in the dashboard.
2. Copy your embed code.
3. Add the embed code to your website.
4. Upload or paste your customer knowledge documents.
5. Test the floating widget using real customer questions.
6. Review chat history and token usage in the dashboard.

## How To Add The Widget To Your Website

The dashboard shows an embed snippet. In production, this snippet should point to the hosted widget script and the hosted backend API, not `localhost`.

You add the snippet to your website HTML, usually before `</body>`.

The snippet includes:

- `widgetId`: identifies the widget instance for your account
- `customerKey`: identifies your tenant
- `apiBaseUrl`: points to the hosted backend API
- `scriptUrl`: points to the hosted widget script you serve to customers
- `hostPageUrl`: tells the widget which page the visitor is on

## How To Upload RAG Documents

Use the `Upload or paste customer documents` section in the dashboard.

You can:

- upload a `.txt`, `.md`, or `.json` file
- paste content manually
- edit a saved document
- delete a saved document
- review which documents were used by a conversation answer

Each document should have:

- a clear title
- a stable source key
- focused tags
- direct factual content

## Best Practices For RAG Documents

Write for retrieval, not for marketing.

Good documents are:

- short and factual
- specific
- broken into one topic per document
- written using the same words customers will ask

Good examples:

- `Refund policy`
- `Pricing plans`
- `Onboarding and support`
- `Shipping times`
- `Cancellation policy`

Bad examples:

- long mixed documents covering many unrelated topics
- vague marketing copy
- slogans without factual details
- documents that hide important facts in large paragraphs

## Recommended Upload Style

Prefer one document per topic.

Recommended size:

- 50 to 400 words per topic document

Recommended structure:

```text
Title: Refund policy
Source key: refund-policy
Tags: refund,billing,policy
Content:
Customers get a 21-day refund window on first purchases.
Approved refunds are processed within 5 business days.
Refund requests must be sent through support email.
```

This is better than combining refunds, pricing, onboarding, and shipping in one large file.

## Best Upload Timing

Upload or update documents when:

- pricing changes
- refund/cancellation rules change
- onboarding steps change
- support coverage changes
- product limits or feature availability changes

Recommended operational habit:

- review knowledge documents before launching the widget
- review them again whenever customer-facing policy changes
- retest top customer questions after each important update

## How To Test If RAG Is Working

Ask questions that can only be answered from the documents you uploaded.

Example:

If your document says:

```text
Customers get a 21-day refund window.
Refunds are processed within 5 business days.
```

Ask:

- `What is the refund policy?`
- `How long does refund processing take?`

Expected result:

- the answer should mention `21-day refund window`
- the answer should mention `5 business days`

If the assistant says the information is not available, then:

- the document content may not match the question terms well
- the topic may need its own dedicated document
- the document may need clearer wording

## How To Write Better Questions For Testing

Use realistic customer phrasing.

Good test questions:

- `What is the refund policy?`
- `Do you offer onboarding support?`
- `How much does the enterprise plan cost?`
- `Can I cancel after the first month?`

Avoid vague questions like:

- `Tell me about your service`
- `What is your policy`

Specific questions produce better retrieval.

## Edit And Delete Documents

In the dashboard:

- click `Edit` to load a document back into the form
- update the content and save it again
- click `Delete` to remove a document you no longer want used

Use editing when:

- policy text changed
- pricing changed
- product names changed
- support scope changed

Use delete when:

- the information is obsolete
- the document is duplicated
- the content causes wrong answers

## Chat History And Usage

The dashboard shows:

- customer conversations
- message history
- the exact knowledge source key used for retrieved answers
- prompt tokens
- completion tokens
- estimated token cost

Use this to:

- see what customers actually ask
- find missing knowledge topics
- identify expensive queries
- improve your RAG documents over time

## Operational Recommendations

- start with 3 to 10 small high-quality documents
- focus first on pricing, onboarding, refund policy, and support scope
- avoid uploading raw internal documents without cleanup
- rewrite documents so they are customer-facing and direct
- review chat logs weekly at the beginning

## Summary

To get strong results:

- keep documents short and specific
- use one topic per document
- include exact terms customers will ask
- test with realistic questions
- edit or delete weak documents quickly

The widget performs best when the knowledge base is small, explicit, and current.
