import requests
from requests.auth import HTTPBasicAuth
from datetime import datetime

class ZoomService:
    def __init__(self, client_id: str, client_secret: str, account_id: str):
        self.client_id = client_id
        self.client_secret = client_secret
        self.account_id = account_id
        self.base_url = "https://api.zoom.us/v2"
        self.access_token = self.get_access_token()

    def get_access_token(self) -> str:
        url = "https://zoom.us/oauth/token"
        response = requests.post(
            url,
            params={"grant_type": "account_credentials", "account_id": self.account_id},
            auth=HTTPBasicAuth(self.client_id, self.client_secret),
        )
        if response.status_code != 200:
            raise Exception(f"Failed to get Zoom token: {response.text}")
        return response.json()["access_token"]

    def create_meeting(self, topic: str, scheduled_date: datetime, duration: int = 30) -> dict:
        headers = {
            "Authorization": f"Bearer {self.access_token}",
            "Content-Type": "application/json"
        }

        payload = {
            "topic": topic,
            "type": 2,
            "scheduled_date": scheduled_date.strftime("%Y-%m-%dT%H:%M:%SZ"),
            "duration": duration,
            "timezone": "UTC",
            "settings": {
                "join_before_host": True,
                "waiting_room": True
            }
        }

        response = requests.post(f"{self.base_url}/users/me/meetings", json=payload, headers=headers)
        if response.status_code != 201:
            raise Exception(f"Zoom meeting creation failed: {response.text}")
        return response.json()






# import jwt
 
# from datetime import datetime, timedelta
# import requests
# from fastapi import HTTPException
# from app.core.config import settings

# class ZoomService:
#     @staticmethod
#     def create_meeting(
#         topic: str,
#         scheduled_date: datetime,
#         duration: int = 60,
#         password: str = None
#     ) -> dict:
#         """
#         Creates a Zoom meeting using JWT authentication
#         Args:
#             topic: Meeting topic
#             scheduled_date: datetime object for meeting start
#             duration: Meeting duration in minutes
#             password: Optional meeting password
#         Returns:
#             dict: Zoom meeting details (id, join_url, etc.)
#         """
#         try:
#             # 1. Generate JWT Token
#             token = ZoomService._generate_jwt_token()
            
#             # 2. Prepare meeting payload
#             payload = {
#                 "topic": topic,
#                 "type": 2,  # Scheduled meeting
#                 "scheduled_date": scheduled_date.isoformat(),
#                 "duration": duration,
#                 "timezone": "UTC",
#                 "settings": {
#                     "host_video": True,
#                     "participant_video": True,
#                     "join_before_host": False,
#                     "waiting_room": True,
#                     "auto_recording": "cloud",
#                     "use_pmi": False
#                 }
#             }
            
#             if password:
#                 payload["password"] = password

#             # 3. Make API request
#             response = requests.post(
#                 f"https://api.zoom.us/v2/users/{settings.ZOOM_USER_EMAIL}/meetings",
#                 headers={
#                     "Authorization": f"Bearer {token}",
#                     "Content-Type": "application/json"
#                 },
#                 json=payload
#             )
            
#             response.raise_for_status()
#             return response.json()

#         except requests.exceptions.RequestException as e:
#             raise HTTPException(
#                 status_code=400,
#                 detail=f"Zoom API error: {str(e)}"
#             )

#     @staticmethod
#     def _generate_jwt_token() -> str:
#         """Generates a JWT token for Zoom API authentication"""
#         now = datetime.now()
#         expiration = now + timedelta(minutes=20)
        
#         payload = {
#             "iss": settings.ZOOM_API_KEY,
#             "exp": int(expiration.timestamp())
#         }
        
#         return jwt.encode(
#             payload,
#             settings.ZOOM_API_SECRET,
#             algorithm="HS256"
#         )











# # import requests
# # from fastapi import HTTPException
# # from app.core.config import settings
# # from datetime import datetime
# # from typing import Optional, Dict

# # class ZoomService:
# #     @staticmethod
# #     def get_access_token() -> str:
# #         """
# #         Get a new access token using OAuth credentials
# #         """
# #         try:
# #             response = requests.post(
# #                 "https://zoom.us/oauth/token",
# #                 params={
# #                     "grant_type": "account_credentials",
# #                     "account_id": settings.ZOOM_ACCOUNT_ID
# #                 },
# #                 auth=(settings.ZOOM_CLIENT_ID, settings.ZOOM_CLIENT_SECRET)
# #             )
# #             response.raise_for_status()
# #             return response.json()["access_token"]
# #         except Exception as e:
# #             raise HTTPException(
# #                 status_code=400,
# #                 detail=f"Error getting Zoom access token: {str(e)}"
# #             )

# #     @staticmethod
# #     def create_meeting(
# #         topic: str,
# #         scheduled_date: datetime,
# #         duration: int = 60,
# #         timezone: str = "UTC"
# #     ) -> Optional[Dict]:
# #         """
# #         Create a new Zoom meeting
# #         """
# #         access_token = ZoomService.get_access_token()
        
# #         headers = {
# #             "Authorization": f"Bearer {access_token}",
# #             "Content-Type": "application/json"
# #         }
        
# #         payload = {
# #             "topic": topic,
# #             "type": 2,  # Scheduled meeting
# #             "scheduled_date": scheduled_date.isoformat(),
# #             "duration": duration,
# #             "timezone": timezone,
# #             "settings": {
# #                 "host_video": True,
# #                 "participant_video": True,
# #                 "join_before_host": False,
# #                 "waiting_room": True,
# #             }
# #         }
        
# #         try:
# #             response = requests.post(
# #                 "https://api.zoom.us/v2/users/me/meetings",
# #                 headers=headers,
# #                 json=payload
# #             )
# #             response.raise_for_status()
# #             return response.json()
# #         except Exception as e:
# #             raise HTTPException(
# #                 status_code=400,
# #                 detail=f"Error creating Zoom meeting: {str(e)}"
# #             )