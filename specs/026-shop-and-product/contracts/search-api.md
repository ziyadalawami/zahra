# Contract: live search

`GET /api/search?locale={en|ar}&q={text}`

Read only, public, no session. Used by the search panel; the shop page doesn't need it.

| Input | Rule |
|-------|------|
| `locale` | `en` or `ar` |
| `q` | text; trimmed, 1 to 100 letters, and at least 2 after `normalizeSearchText` |

Checked with Zod. Other query values are ignored.

**200**

```json
{
  "total": 3,
  "products": [
    {
      "slug": "tulip-carnival",
      "name": "Tulip Carnival",
      "categoryName": "Bouquets",
      "price": "$58.00",
      "inStock": true,
      "image": { "path": "/images/products/tulip-carnival-1.jpg" },
      "match": { "start": 0, "end": 5 }
    }
  ]
}
```

- `total` equals the count on `/{locale}/shop?q={q}`, and `products` are its first five, in its order.
- `inStock` is the only thing said about stock.
- `match` is `null` when the text was found in the product's name in the other language.

| Status | Body | When |
|--------|------|------|
| 400 | `{ "error": "invalid" }` | bad `locale` or `q` |
| 500 | `{ "error": "unexpected" }` | the catalog can't be read; the log gets the reason, never the text |

Every answer has `cache-control: private, no-store`. Other methods get Next's own 405.
