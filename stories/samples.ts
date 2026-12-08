export const agreement = `# Consent to the processing of personal data

I, **{{patient.name}}**, born {{patient.birth}}, agree that the clinic keeps and uses my personal data to treat me.

## What the clinic keeps

- name, date of birth and contacts;
- the history of visits and treatment;
- pictures and scans.

## My rights

1. See the data the clinic keeps about me.
2. Ask to correct it.
3. Take this consent back in writing.

> The consent is valid until I take it back.

| Signed | Date |
| --- | --- |
| {{patient.name}} | {{today}} |
`

export const fields = [
  { key: 'patient.name', label: 'Patient name' },
  { key: 'patient.birth', label: 'Date of birth' },
  { key: 'today', label: 'Today' },
]

export const samples = { 'patient.name': 'Anna Sargsyan', 'patient.birth': '12.03.1990', 'today': '08.12.2026' }
