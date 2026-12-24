# In your own words (one or two sentences each), explain: client and server, request and response, a status code (give two examples), an API, JSON, the terminal, Node and npm, Vite, and a Git commit. Do not copy from this course; the point is that you can say it yourself.

#client:#is the workstation that recieves or requests the services.
server:server is a system/program/application that give reponse for what's been requested my client.
Request:is a message sent from client seeking information or action to server.
Reponse:is the reply given from server to the request raised by client.
Status code: this are the part of server's response to define outcome for client request.
1xx - continue with process
2xx - successful
3xx - Redirection
4xx - bad syntax
API:application programming interface - allows 2 computer to interact/communicate with each for data exchange
Json: javascript object notation, building blocks are objects(key-value), arrays(ordered list) and values(str,num,bool,arr)
Terminal: iterface to communicate with system using commands(ls,cd,pwd,mkdir,dir)
Node:any device that communicates over the network
npm: node package manager- A cmd tool used to manage and install packages
Vite: is a fast server
Git: manages and records changes to files, useful to work in colab
commit, branch,merge,push/pull


# 2 # Watch a real request. Open any site you like, open the Network tab, refresh, and pick one request. Take a screenshot showing its URL, method and status code, and write a sentence about what it asked for.

url:GET https://api.github.com/repos/maplibre/maplibre-gl-js
Method: GET
status code: 200 OK


# 3#Call a real API. Open https://api.github.com/repos/maplibre/maplibre-gl-js in a browser tab. Write down three fields from the JSON answer and their values (for example the name, the licence name and the star count).

"name": "maplibre-gl-js"

"license": {
    "key": "other",
    "name": "Other",
    "spdx_id": "NOASSERTION",
    "url": null,
    "node_id": "MDc6TGljZW5zZTA="
  },

"stargazers_count": 12234,