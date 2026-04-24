from apscheduler.schedulers.background import BackgroundScheduler
from django_apscheduler.jobstores import DjangoJobStore
from relief_core.osint_scraper import fetch_google_news_rss, fetch_reddit_json
import os

def start():
    # Only run the scheduler once (prevent auto-reloader double instances)
    if os.environ.get('RUN_MAIN') != 'true':
        return

    scheduler = BackgroundScheduler(timezone="UTC")
    scheduler.add_jobstore(DjangoJobStore(), "default")
    
    scheduler.add_job(
        fetch_google_news_rss,
        "interval",
        minutes=1,
        id="fetch_google_news_rss",
        replace_existing=True,
    )
    
    scheduler.add_job(
        fetch_reddit_json,
        "interval",
        minutes=1,
        id="fetch_reddit_json",
        replace_existing=True,
    )
    
    scheduler.start()
