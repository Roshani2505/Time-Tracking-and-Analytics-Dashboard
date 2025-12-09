AI-Powered Daily Time Tracking & Analytics Dashboard
📌 Short Description

AI Time Tracker is a web application that allows users to log daily activities in minutes, visualize how their 24 hours are spent, and analyze time usage per category with an interactive dashboard. The application uses Firebase Authentication and Realtime Database to store data securely, and provides a highly responsive and user-friendly interface.

🔗 Live Demo
[View Live Demo](https://roshani2505.github.io/Time-Tracking-and-Analytics-Dashboard/)

🎥 Video Walkthrough

Watch Video Walkthrough https://youtu.be/wHdXUADz37E

A 2–5 minute video showcasing app features, dashboard, and "No data available" state.

🛠️ Tech Stack

Frontend: HTML, CSS, JavaScript, DOM manipulation

Backend & Database: Firebase Authentication + Firebase Realtime Database

Visualization: Chart.js (Pie Chart, Bar Chart)

Deployment: GitHub Pages

AI Tools Used: ChatGPT, V0.dev, Replit, Bolt.new (for scaffolding, UI ideas, helper functions, and content generation)

⚙️ Features

User Authentication:

Sign in via Google or Email/Password.

Only authenticated users can log activities and view the dashboard.

Activity Logging:

Select date and add multiple activities with name, category, and duration.

Remaining minutes per day are displayed (max 1440 minutes).

Edit or delete activities.

Analytics Dashboard:

Date-based analytics for logged activities.

Summary stats: Total time, number of activities, top category.

Visualizations: Pie chart (time per category), bar chart (activity duration).

"No data available" screen with call-to-action when no activities are logged.

Responsive UI:

Works seamlessly on mobile, tablet, and desktop.

Smooth animations, button hover effects, clean layout.

🚀 How to Run the Project Locally

Clone the repository

git clone https://github.com/Roshani2505/Time-Tracking-and-Analytics-Dashboard.git
cd Time-Tracking-and-Analytics-Dashboard



Set up Firebase

Create a Firebase project.

Enable Authentication (Google & Email/Password).

Enable Realtime Database and copy your Firebase config into firebase.js.

Add your app domain in Firebase auth settings (localhost for dev, deployed URL for live).

Open index.html in a browser

Or serve via VS Code Live Server for local dev.

### 📸 Screenshots / GIFs

**Landing Page**  
![Landing Page](assets/landing.png)

**Login Page**  
![Login Page](assets/login.png)

**Activity Logging Form & Dashboard**  
![Activity Logging](assets/activity-logging.png)

**No Data Available State**  
![No Data](assets/no-data.png)



💡 Future Improvements

Add monthly/weekly reports with charts.

Integrate AI suggestions to optimize time usage.

Add push notifications or reminders for activity logging.

Improve accessibility and theming options.

📂 Project Structure
/assets         # Images and illustrations
index.html      # Landing page
login.html      # Login & Signup page
dashboard.html  # Analytics dashboard
style.css       # CSS styling
firebase.js     # Firebase configuration & helper functions
script.js       # Auth + Activity CRUD logic
dashboard.js    # Analytics dashboard logic

📤 Submission

GitHub Repo Link: https://github.com/Roshani2505/Time-Tracking-and-Analytics-Dashboard

Deployed App Link: https://roshani2505.github.io/Time-Tracking-and-Analytics-Dashboard/

Video Walkthrough Link: https://your-video-link-here