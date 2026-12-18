# Monarch Portfolio

A modern, elegant, and responsive personal portfolio website showcasing my skills, experience, projects, and achievements as an AI and Machine Learning enthusiast.

## Features

- **Sleek Dark Theme Design** - Modern aesthetics with accent color highlights and smooth animations
- **Fully Responsive** - Optimized for all device sizes from mobile to desktop
- **Interactive Project Filtering** - Filter projects by category (Web Development, Machine Learning, GenAI)
- **Animated Elements** - Smooth transitions and hover effects for enhanced user experience
- **Comprehensive Sections**:
    - Hero section with introduction
    - About section with skills
    - Experience timeline
    - Projects portfolio with filtering
    - Achievements and hackathons
    - Certifications
    - Contact form and information
    - Social media integration

## Technologies Used

- HTML5
- CSS3
- JavaScript
- Font Awesome for icons
- Google Fonts (Cinzel and Cormorant Garamond)

## Installation and Setup

1. Clone the repository:
    
    ```
    git clone https://github.com/yourusername/monarch-portfolio.git
    ```
    
2. Navigate to the project directory:
    
    ```
    cd monarch-portfolio
    ```
    
3. Open the `index.html` file in your browser or set up a local development server.

## Project Structure

```
monarch-portfolio/
├── index.html            # Page structure and fixed copy
├── styles.css            # All page styling
├── js/
│   └── app.js             # Interactions and JSON rendering
├── data/
│   ├── projects.json
│   ├── achievements.json
│   ├── certifications.json
│   └── skills.json
├── images/                # Images and assets
└── README.md
```

## Updating portfolio content

Edit the JSON files in `data/` to add or update projects, achievements, certificates, and technical skills. Keep the same field names as the existing entries. Project images should be placed in `images/` and referenced with a path such as `images/new-project.png`. Project categories use `web`, `ml`, and/or `genai` so the existing filters continue to work.

Because browsers restrict JSON loading from `file://`, open the portfolio through a local web server. From this folder, run `python -m http.server 8000`, then visit `http://localhost:8000`.

## Customization

- **Colors**: Edit the CSS variables in the `:root` selector to change the color scheme
- **Fixed page copy**: Update the text and headings in `index.html`
- **Images**: Replace images in the "images" folder with your own
- **Projects, skills, achievements, certificates**: Update JSON files in `data/`
- **Experience**: Update work and volunteer experiences in `index.html`

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Opera (latest)

## Contact

- **Email**: [abhayemani8@gmail.com](mailto:abhayemani8@gmail.com)
- **LinkedIn**: [E.Y.S.V.S Abhay](https://www.linkedin.com/in/e-y-s-v-s-abhay/)
- **GitHub**: [MONARCH1108](https://github.com/MONARCH1108)

## License

This project is licensed under the MIT License - see the LICENSE file for details.

---

© 2025 E.Y.S.V.S Abhay/MONARCH_ROYALE
