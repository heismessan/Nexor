from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.cron import CronTrigger
from app.services.scraping_service import run_all_scrapers
import asyncio

scheduler = AsyncIOScheduler()

def start_scheduler():
    # 6h UTC et 18h UTC tous les jours
    scheduler.add_job(
        run_all_scrapers,
        CronTrigger(hour="6,18", minute="0"),
        id="scrape_job",
        replace_existing=True,
        misfire_grace_time=300,
    )
    scheduler.start()
    print("✓ Scheduler démarré — scraping à 6h et 18h UTC")