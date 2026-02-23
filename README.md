Artwork table - Custom Selection Task:

- A React application featuring a paginated data table with a custom multipage selection logic, built with PrimeReact and Art Institute of Chicago API

Technical discussions:

- Used a separate state to track selected ids to make them persistant
- Used deselectedId to make custom selection unchecked rows when we move from one page and
  revert back to the same page to make them unselected
- Used lazy loading to load current page details or rows only with minimal API calls
- used set to make solve duplicates and due to its time complexity
- Selects the other rows in other pages when the user loads only it does not automatically
  do unnecessary API calls
- Ensures consistent selection and global count

TechStack:

- React (Vite)
- TypeScript
- PrimeReact
- PrimeReact Saga Blue Theme
- Art Institute of Chicago Public API

Installation & Setup:

- npm install
- npm run dev
- npm run build
