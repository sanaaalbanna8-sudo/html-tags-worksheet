/* الجزء الأول: الوسوم من «دليل وسوم HTML» (مولَّد من js/data-*.js) */
const TAG_SECTIONS = [
 {
  "id": "structure",
  "title": "هيكل الصفحة",
  "en": "Page Structure",
  "kind": "tag",
  "rows": [
   {
    "id": "t1",
    "n": 1,
    "tag": "<!DOCTYPE html>",
    "en": "Document Type Declaration"
   },
   {
    "id": "t2",
    "n": 2,
    "tag": "<html>",
    "en": "HTML Root Element"
   },
   {
    "id": "t3",
    "n": 3,
    "tag": "<head>",
    "en": "Head"
   },
   {
    "id": "t4",
    "n": 4,
    "tag": "<title>",
    "en": "Title"
   },
   {
    "id": "t5",
    "n": 5,
    "tag": "<meta charset>",
    "en": "Meta – Character Set"
   },
   {
    "id": "t6",
    "n": 6,
    "tag": "<meta viewport>",
    "en": "Meta – Viewport"
   },
   {
    "id": "t7",
    "n": 7,
    "tag": "<meta description>",
    "en": "Meta – Description"
   },
   {
    "id": "t8",
    "n": 8,
    "tag": "<link>",
    "en": "Link (External Resource)"
   },
   {
    "id": "t9",
    "n": 9,
    "tag": "<style>",
    "en": "Style"
   },
   {
    "id": "t10",
    "n": 10,
    "tag": "<script>",
    "en": "Script"
   },
   {
    "id": "t11",
    "n": 11,
    "tag": "<body>",
    "en": "Body"
   }
  ]
 },
 {
  "id": "layout",
  "title": "تقسيم الصفحة وتخطيطها",
  "en": "Layout & Semantic Tags",
  "kind": "tag",
  "rows": [
   {
    "id": "t12",
    "n": 12,
    "tag": "<header>",
    "en": "Header"
   },
   {
    "id": "t13",
    "n": 13,
    "tag": "<nav>",
    "en": "Navigation"
   },
   {
    "id": "t14",
    "n": 14,
    "tag": "<main>",
    "en": "Main Content"
   },
   {
    "id": "t15",
    "n": 15,
    "tag": "<section>",
    "en": "Section"
   },
   {
    "id": "t16",
    "n": 16,
    "tag": "<article>",
    "en": "Article"
   },
   {
    "id": "t17",
    "n": 17,
    "tag": "<aside>",
    "en": "Aside"
   },
   {
    "id": "t18",
    "n": 18,
    "tag": "<footer>",
    "en": "Footer"
   },
   {
    "id": "t19",
    "n": 19,
    "tag": "<div>",
    "en": "Division (Container)"
   },
   {
    "id": "t20",
    "n": 20,
    "tag": "<span>",
    "en": "Span"
   }
  ]
 },
 {
  "id": "text",
  "title": "النصوص والقوائم",
  "en": "Text & Lists",
  "kind": "tag",
  "rows": [
   {
    "id": "t21",
    "n": 21,
    "tag": "<h1> … <h6>",
    "en": "Headings"
   },
   {
    "id": "t22",
    "n": 22,
    "tag": "<p>",
    "en": "Paragraph"
   },
   {
    "id": "t23",
    "n": 23,
    "tag": "<br>",
    "en": "Line Break"
   },
   {
    "id": "t24",
    "n": 24,
    "tag": "<hr>",
    "en": "Horizontal Rule"
   },
   {
    "id": "t25",
    "n": 25,
    "tag": "<strong>",
    "en": "Strong Importance"
   },
   {
    "id": "t26",
    "n": 26,
    "tag": "<em>",
    "en": "Emphasis"
   },
   {
    "id": "t27",
    "n": 27,
    "tag": "<ul>",
    "en": "Unordered List"
   },
   {
    "id": "t28",
    "n": 28,
    "tag": "<ol>",
    "en": "Ordered List"
   },
   {
    "id": "t29",
    "n": 29,
    "tag": "<li>",
    "en": "List Item"
   },
   {
    "id": "t30",
    "n": 30,
    "tag": "<blockquote>",
    "en": "Block Quotation"
   }
  ]
 },
 {
  "id": "links-media",
  "title": "الروابط والصور والوسائط",
  "en": "Links & Media",
  "kind": "tag",
  "rows": [
   {
    "id": "t31",
    "n": 31,
    "tag": "<a>",
    "en": "Anchor (Hyperlink)"
   },
   {
    "id": "t32",
    "n": 32,
    "tag": "<a href=\"…\">",
    "en": "Anchor (Page Bookmark)"
   },
   {
    "id": "t33",
    "n": 33,
    "tag": "<img>",
    "en": "Image"
   },
   {
    "id": "t34",
    "n": 34,
    "tag": "<figure>",
    "en": "Figure"
   },
   {
    "id": "t35",
    "n": 35,
    "tag": "<figcaption>",
    "en": "Figure Caption"
   },
   {
    "id": "t36",
    "n": 36,
    "tag": "<audio>",
    "en": "Audio"
   },
   {
    "id": "t37",
    "n": 37,
    "tag": "<video>",
    "en": "Video"
   },
   {
    "id": "t38",
    "n": 38,
    "tag": "<iframe>",
    "en": "Inline Frame"
   }
  ]
 },
 {
  "id": "tables",
  "title": "الجداول",
  "en": "Tables",
  "kind": "tag",
  "rows": [
   {
    "id": "t39",
    "n": 39,
    "tag": "<table>",
    "en": "Table"
   },
   {
    "id": "t40",
    "n": 40,
    "tag": "<caption>",
    "en": "Table Caption"
   },
   {
    "id": "t41",
    "n": 41,
    "tag": "<thead>",
    "en": "Table Head"
   },
   {
    "id": "t42",
    "n": 42,
    "tag": "<tbody>",
    "en": "Table Body"
   },
   {
    "id": "t43",
    "n": 43,
    "tag": "<tr>",
    "en": "Table Row"
   },
   {
    "id": "t44",
    "n": 44,
    "tag": "<th>",
    "en": "Table Header Cell"
   },
   {
    "id": "t45",
    "n": 45,
    "tag": "<td>",
    "en": "Table Data Cell"
   }
  ]
 },
 {
  "id": "forms",
  "title": "النماذج وحقول الإدخال",
  "en": "Forms & Inputs",
  "kind": "tag",
  "rows": [
   {
    "id": "t46",
    "n": 46,
    "tag": "<form>",
    "en": "Form"
   },
   {
    "id": "t47",
    "n": 47,
    "tag": "<label>",
    "en": "Label"
   },
   {
    "id": "t48",
    "n": 48,
    "tag": "<input type=\"…\">",
    "en": "Text Field"
   },
   {
    "id": "t49",
    "n": 49,
    "tag": "<input type=\"…\">",
    "en": "Radio Button"
   },
   {
    "id": "t50",
    "n": 50,
    "tag": "<input type=\"…\">",
    "en": "Check Box"
   },
   {
    "id": "t51",
    "n": 51,
    "tag": "<textarea>",
    "en": "Text Area"
   },
   {
    "id": "t52",
    "n": 52,
    "tag": "<select>",
    "en": "Select (Drop-down List)"
   },
   {
    "id": "t53",
    "n": 53,
    "tag": "<option>",
    "en": "Option"
   },
   {
    "id": "t54",
    "n": 54,
    "tag": "<button>",
    "en": "Button"
   },
   {
    "id": "t55",
    "n": 55,
    "tag": "<fieldset>",
    "en": "Field Set"
   },
   {
    "id": "t56",
    "n": 56,
    "tag": "<legend>",
    "en": "Legend"
   }
  ]
 },
 {
  "id": "interactive",
  "title": "العناصر التفاعلية",
  "en": "Interactive Elements",
  "kind": "tag",
  "rows": [
   {
    "id": "t57",
    "n": 57,
    "tag": "<map> + <area>",
    "en": "Image Map & Area (Hot Spots)"
   },
   {
    "id": "t58",
    "n": 58,
    "tag": "<details>",
    "en": "Details (Disclosure)"
   },
   {
    "id": "t59",
    "n": 59,
    "tag": "<summary>",
    "en": "Summary"
   },
   {
    "id": "t60",
    "n": 60,
    "tag": "<dialog>",
    "en": "Dialog (Pop-up)"
   }
  ]
 },
 {
  "id": "attributes",
  "title": "الخصائص (Attributes)",
  "en": "Attributes",
  "kind": "attr",
  "rows": [
   {
    "id": "t61",
    "n": 61,
    "tag": "id=\"…\"",
    "en": "Identifier"
   },
   {
    "id": "t62",
    "n": 62,
    "tag": "class=\"…\"",
    "en": "Class"
   },
   {
    "id": "t63",
    "n": 63,
    "tag": "style=\"…\"",
    "en": "Inline Style"
   },
   {
    "id": "t64",
    "n": 64,
    "tag": "href=\"…\"",
    "en": "Hypertext Reference"
   },
   {
    "id": "t65",
    "n": 65,
    "tag": "src=\"…\"",
    "en": "Source"
   },
   {
    "id": "t66",
    "n": 66,
    "tag": "alt=\"…\"",
    "en": "Alternative Text"
   },
   {
    "id": "t67",
    "n": 67,
    "tag": "target=\"…\"",
    "en": "Target"
   },
   {
    "id": "t68",
    "n": 68,
    "tag": "width=\"…\" height=\"…\"",
    "en": "Width & Height"
   },
   {
    "id": "t69",
    "n": 69,
    "tag": "lang=\"…\" dir=\"…\"",
    "en": "Language & Direction"
   },
   {
    "id": "t70",
    "n": 70,
    "tag": "title=\"…\"",
    "en": "Title (Tooltip)"
   },
   {
    "id": "t71",
    "n": 71,
    "tag": "name=\"…\"",
    "en": "Name"
   },
   {
    "id": "t72",
    "n": 72,
    "tag": "placeholder=\"…\"",
    "en": "Placeholder"
   },
   {
    "id": "t73",
    "n": 73,
    "tag": "required",
    "en": "Required"
   },
   {
    "id": "t74",
    "n": 74,
    "tag": "onclick / onmouseover",
    "en": "Event Attributes"
   },
   {
    "id": "t75",
    "n": 75,
    "tag": "colspan=\"…\"",
    "en": "Column Span"
   }
  ]
 }
];
