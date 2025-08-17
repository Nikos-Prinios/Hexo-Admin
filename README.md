# Hexo Admin CLI

A command-line interface (CLI) based administration panel for Hexo blogs, built with Next.js and designed for local development and management.

## Features

-   **Dashboard:** Overview of your Hexo blog.
-   **Article Management:** Create, edit, and delete blog posts.
-   **Page Management:** Create, edit, and delete static pages.
-   **Media Management:** Upload images (with automatic resizing) and other media, with options to convert images to JPG and copy Markdown insertion commands.
-   **Tag Management:** Manage your blog post tags.
-   **Hexo Commands:** Execute common Hexo commands (generate, deploy, serve, clean) directly from the interface.

## Installation

To install and run the Hexo Admin CLI, follow these steps:

1.  **Clone this repository** (or download the release package).
2.  **Navigate to the project directory** in your terminal:
    ```bash
    cd /path/to/hexo-admin-cli-release
    ```
3.  **Run the installation script:**
    ```bash
    ./install.sh
    ```
    This script will check for Node.js and npm, and then install all necessary project dependencies.

## Usage

Once installed, you can start the Hexo Admin CLI development server:

```bash
npm run dev
```

The admin panel will typically be accessible in your web browser at: `http://localhost:3000`

**Important:** This admin panel is designed to work with your local Hexo blog. Ensure your Hexo blog's root directory is correctly configured for the media upload feature. The media uploader expects the Hexo root to be passed from the environment where the admin panel is launched.

## Configuration

The media upload feature assumes your Hexo blog's `source/images/` directory is used for global assets. Images uploaded through the admin panel will be saved to this location.

## Contributing

Contributions are welcome! If you find a bug or have a feature request, please open an issue.

## License

This project is licensed under the MIT License.
