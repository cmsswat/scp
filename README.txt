# Swat Car Parking Management System (Redesigned)

**Location:** Qambar City Center, Mingora Swat  
**Submitted by:** M. Siraj, Babar Iqbal, Zaryab Hussain

## Login
- Username: `SCP`
- Password: `1212`

## What's new in this redesign
- Official logo on login, header and footer
- Colorful vehicle avatars (each type has its own color)
- Data-entry panel on the LEFT that slides in / out on click
- Full-screen parking map when the panel is hidden
- Clear zone labels: North / South / West / East / Center
- Spot codes match the map: N-01…N-10, C-01…C-20, S-01…S-10, W-01…W-10, E-01…E-10
- Click any empty spot to assign it instantly
- Collapsible parked-vehicles table
- Modern colorful UI with gradients and better contrast

## Main features
- 60 graphical parking spaces
- Entry and exit gates
- Vehicle type selector with colorful avatars
- Vehicle / owner / CNIC / phone details
- Automatic token number
- Printable parking token
- Amount received and outstanding amount
- Rs. 200 parking charge per 24-hour period
- Additional Rs. 200 whenever a new midnight period is crossed
- Checkout and automatic clearing of parking space
- Hover popup for parked vehicle information
- Daily cash calculation
- Daily closing and history
- JSON backup

## Important storage note
This is an offline browser project. Data is stored in the browser's localStorage.
Use **BACKUP JSON** regularly.

## How to run
Open `index.html` in any modern browser. No server required.

## How to use the sliding panel
- Click the green **Entry Panel** button in the top bar to show / hide the left form.
- When the panel is hidden the parking map uses the full width.
- You can also close the panel with the ✕ button inside it.
