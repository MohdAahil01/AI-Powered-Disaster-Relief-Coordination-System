# AI-Powered Disaster Relief Coordination System

A full-stack platform transforming disaster management through real-time AI verification, resource optimization, and seamless volunteer coordination. This system connects citizens, volunteers, and emergency responders in a unified interface to accelerate response times and save lives.

## 🚀 Key Features

*   **Real-time Incident Reporting**: Citizens can instantly report disasters (fire, flood, medical) with geolocation and image uploads.
*   **AI-Powered Verification**: Automated severity assessment and confidence scoring using AI to filter false reports and prioritize critical incidents.
*   **Live Disaster Map**: Interactive, real-time visualization of active emergencies and volunteer locations for strategic decision-making.
*   **Volunteer Coordination**: Skill-based task assignment and mobilization features for verified volunteers.
*   **Resource Management**: Track and allocate essential resources (food, water, medical kits) efficiently.

## 🛠️ Technology Stack

### Frontend
*   **Framework**: [Next.js](https://nextjs.org/) (React)
*   **Styling**: [Tailwind CSS](https://tailwindcss.com/)
*   **Maps**: [Leaflet](https://leafletjs.com/) & [React-Leaflet](https://react-leaflet.js.org/)
*   **Icons**: Lucide React

### Backend
*   **Framework**: [Django](https://www.djangoproject.com/)
*   **API**: Django REST Framework (DRF)
*   **Database**: SQLite (Development) / PostgreSQL (Production ready)
*   **AI Integration**: Python (Generative AI / Computer Vision compatible)

## ⚙️ Installation & Setup

Follow these steps to get the project running locally.

### Prerequisites
*   Python 3.8+
*   Node.js 18+ and npm
*   Git

### 1. Clone the Repository
```bash
git clone https://github.com/MohdAahil01/AI-Powered-Disaster-Relief-Coordination-System.git
cd AI-Powered-Disaster-Relief-Coordination-System
```

### 2. Backend Setup
Navigate to the backend directory, set up the virtual environment, and install dependencies.

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
# venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install django djangorestframework django-cors-headers pillow

# Run migrations
python manage.py migrate

# Create a superuser (for admin access)
python manage.py createsuperuser

# Start the server
python manage.py runserver
```
The backend API will be available at `http://127.0.0.1:8000/`.

### 3. Frontend Setup
Open a new terminal, navigate to the frontend directory, and start the development server.

```bash
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```
The application will be accessible at `http://localhost:3000/`.

## 📖 API Documentation

The backend provides a RESTful API. Common endpoints include:

*   `/api/reports/` - List and create disaster reports.
*   `/api/volunteers/` - Manage volunteer profiles and status.
*   `/api/resources/` - Track relief resources.

## 🤝 Contributing

Contributions are welcome! Please follow these steps:
1.  Fork the repository.
2.  Create a feature branch (`git checkout -b feature/AmazingFeature`).
3.  Commit your changes (`git commit -m 'Add some AmazingFeature'`).
4.  Push to the branch (`git push origin feature/AmazingFeature`).
5.  Open a Pull Request.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
