# DevPulse — Sprint & Kanban Board

A clean, responsive, zero-dependency Kanban and Sprint management web application built with HTML5, CSS3, and Vanilla JavaScript. Designed for instant deployment on **GitHub Pages**.

## Features

- **Drag & Drop Workflow**: Smoothly move tasks across `Backlog`, `In Progress`, `In Review`, and `Done` columns.
- **Quick Move Controls**: One-click stage transitions for mobile and keyboard-friendly workflows.
- **Priority & Tagging**: Organize tasks by `High`, `Medium`, and `Low` priority with custom tags (`Frontend`, `Backend`, `Bug`, `Design`, `Docs`).
- **Live Search & Filtering**: Filter cards instantly by keyword, priority level, or tag.
- **Sprint Progress Metrics**: Real-time completion bar and column distribution counters.
- **JSON Import & Export**: Back up your board to JSON or restore it on any device.
- **Dark / Light Mode**: Theme toggle persisted automatically in `localStorage`.

## Project Structure

```text
devpulse-kanban/
├── index.html
├── styles.css
├── app.js
├── README.md
├── LICENSE
└── .gitignore
```

## Deploy to GitHub Pages

1. Create a new repository on GitHub (e.g. `devpulse-kanban`).
2. Push this folder's contents to the `main` branch:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: DevPulse Kanban Board"
   git branch -M main
   git remote add origin https://github.com/<your-username>/devpulse-kanban.git
   git push -u origin main
   ```
3. Go to **Settings -> Pages -> Build and deployment**, select **Deploy from a branch** (`main` / `(root)`), and save.

## License

Licensed under the [MIT License](LICENSE).
