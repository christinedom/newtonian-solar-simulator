# Newtonian Solar Simulator

Interactive 3D solar system simulator built with JavaScript and Three.js.

This project simulates Newtonian gravity and orbital motion in a browser-based 3D environment. Users can dynamically choose which planets to display, inspect planet stats, pause the simulation, zoom, rotate the camera, and view orbit trails.

## Features

* Real-time 3D solar system rendering
* Newtonian gravity simulation
* Planet orbit trails
* Pause / play functionality
* Clickable planets with stats panel
* Dynamic planet selection using checkboxes
* Camera rotation and zoom controls
* Browser-based rendering using Three.js

## Technologies Used

* JavaScript
* HTML
* CSS
* Three.js
* Vite

## Controls

* Drag the mouse to rotate the camera
* Scroll to zoom in and out
* Click a planet to view its stats
* Use the checkboxes to choose which planets to display
* Click "Apply Selection" to reload the selected planets
* Use the pause button to stop and resume the simulation

## Planet Stats Displayed

* Name
* Mass
* Size
* Distance from the Sun
* Speed
* Current X, Y, and Z position

## Installation

Clone the repository:

```bash
git clone https://github.com/christinedom/newtonian-solar-simulator.git
```

Move into the project folder:

```bash
cd newtonian-solar-simulator
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Then open the local Vite URL shown in the terminal.

## Future Improvements

* Planet textures
* Adjustable simulation speed slider
* Collision detection between planets
* Asteroid spawning
* Planet-follow camera mode
* Save and load simulation states
* Relativity-based gravity mode
