# CSV mapping v1

Each JSON entity array has one CSV file with the same base name. Rows are
sorted by stable entity ID. The first column is that ID and the remaining
columns are sorted by field name.

- Encoding is UTF-8 with a required header.
- Scalars use their JSON lexical value; `null` is an empty cell.
- Arrays and objects use compact JSON strings in RFC 4180-escaped cells.
- IDs and row counts must match the corresponding JSON array exactly.
- CSV is a transport view. JSON remains authoritative for nested values and
  JSON Schema validation.

Ambiguous delimiter-joined arrays are forbidden.
