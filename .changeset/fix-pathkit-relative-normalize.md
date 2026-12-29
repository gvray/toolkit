---
'@gvray/pathkit': patch
---

Normalize `from` and `to` inputs in `relative()` so `.` and `..` segments are resolved before computing the relative path.
