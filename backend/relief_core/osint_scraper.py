import requests
import feedparser
from reports.models import Report
from relief_core.ai_service import AIService

KEYWORDS = ["flood", "fire", "crash", "collapse", "earthquake", "accident"]

def contains_keywords(text):
    text_lower = text.lower()
    return any(kw in text_lower for kw in KEYWORDS)

def fetch_google_news_rss():
    # Google News RSS for local emergencies
    url = "https://news.google.com/rss/search?q=Greater+Noida+disaster+OR+emergency+OR+flood+OR+fire&hl=en-IN&gl=IN&ceid=IN:en"
    feed = feedparser.parse(url)
    
    for entry in feed.entries:
        title = entry.title
        summary = getattr(entry, 'summary', '')
        text_content = f"{title}. {summary}"
        
        if contains_keywords(text_content):
            _process_osint_item(text_content, 'NEWS')

def fetch_reddit_json():
    # Reddit JSON for local area
    url = "https://www.reddit.com/r/noida/new.json?limit=10"
    headers = {'User-Agent': 'ReliefCoreBot/0.1'}
    try:
        response = requests.get(url, headers=headers)
        if response.status_code == 200:
            data = response.json()
            for child in data.get('data', {}).get('children', []):
                post = child.get('data', {})
                title = post.get('title', '')
                selftext = post.get('selftext', '')
                text_content = f"{title}. {selftext}"
                
                if contains_keywords(text_content):
                    _process_osint_item(text_content, 'SOCIAL')
    except Exception as e:
        print(f"Failed to fetch reddit json: {e}")

def _process_osint_item(description, source):
    # Analyze the text using the existing AI pipeline
    analysis = AIService.analyze_report(description, image=None)
    
    verified = analysis['verified']
    if source == 'SOCIAL':
        verified = False  # Quarantine rule for social media
        
    # Prevent duplicate identical descriptions
    if not Report.objects.filter(description=description).exists():
        # Using a default coordinate for the OSINT generic regional capture
        Report.objects.create(
            description=description,
            report_type=analysis['report_type'],
            severity=analysis['severity'],
            confidence_score=analysis['confidence_score'],
            verified=verified,
            source=source,
            latitude=28.4744, 
            longitude=77.5040
        )
