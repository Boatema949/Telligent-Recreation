#!/usr/bin/env python3
import json
from urllib import request

url = 'http://localhost:8000/api/login'
data = json.dumps({'userId': 'admin', 'password': 'password'}).encode('utf-8')
req = request.Request(url, data=data, headers={'Content-Type':'application/json'}, method='POST')
try:
    with request.urlopen(req) as r:
        print('Status:', r.status)
        print('Body:', r.read().decode())
except Exception as e:
    print('Error:', e)
