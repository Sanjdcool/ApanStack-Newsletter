# How to Use Figma AI Prompts

Since you are new to Figma, here is a step-by-step guide on how to use the prompts from `23_UI_UX_Figma_Prompts.md` to generate your designs.

> **Note**: These prompts are designed for Figma's "Make Designs" AI feature.

## Method 1: The Easiest Way (From Home Screen)

Based on your screenshot, you have the **"Make it"** bar right at the top!

1.  **Copy a prompt** from `23_UI_UX_Figma_Prompts.md` (e.g., the "App Shell" prompt).
2.  **Paste it** into the big text box at the top of your Figma home screen that says *"Describe your idea..."*.
3.  Click the **Make it** button.
4.  Figma will automatically create a new design file with your generated screens.

## Method 2: Inside a Design File ("Actions" Menu)

If you are already inside a design file:

1.  **Open Figma** and create a new Design File.
2.  Click the **Actions** button (sparkle icon ✨) in the toolbar, or press `Cmd + K` (Mac) / `Ctrl + K` (Windows).
3.  Select **"Make Designs"** from the menu.
4.  **Copy a prompt** from `23_UI_UX_Figma_Prompts.md`.
    *   *Example*: Copy the text under the `### Figma AI Prompt:` section for the "Dashboard".
5.  **Paste the text** into the input box in Figma.
6.  **Click "Generate"**.
7.  Figma will create a first draft of the screen.

### Tips for Better Results:
*   **Upload References**: If the AI tool allows image uploads, save the reference images (like `dashboard_mockup.png`) from the `artifacts` folder and upload them alongside your prompt to guide the style.
*   **Iterate**: The first result might not be perfect. You can select a section and use "Rewrite" or "Adjust" to change specific parts (e.g., "Make the sidebar dark blue").

## Method 2: Using WireGen or Musho (Plugins)

If you don't have the native AI feature yet, use a plugin:

1.  In Figma, click the **Resources** button (grid icon) in the toolbar > **Plugins**.
2.  Search for **"WireGen"** or **"Musho AI"** and run it.
3.  Paste the prompt into the plugin's text box.
4.  Click **Generate**.

## Manual Design (Using Prompts as a Checklist)

Even without AI, the prompts describe exactly what to build:

1.  **Create a Frame**: Press `F` and select "Desktop" (1440px width).
2.  **Read the Layout section** of the prompt (e.g., "Left sidebar 60px").
3.  **Build the components**:
    *   Draw a rectangle for the sidebar (`R` key).
    *   Add text for the menu items (`T` key).
4.  **Apply Styles**: Use the colors listed in the "Design Tokens" section of `23_UI_UX_Figma_Prompts.md` (e.g., Blue `#3b82f6` for buttons).

## Where to Start?

Start with the **App Shell** prompt first. This creates the layout (sidebar + header) that you will copy-paste for every other screen.

1.  Generate the **App Shell**.
2.  Turn it into a **Component** (right-click > Create Component).
3.  For each new screen (Dashboard, Contacts, etc.), create a new instance of this shell and fill the center area with the specific content from that screen's prompt.
