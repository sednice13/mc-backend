import fetch from 'node-fetch'
export class McController {

    async sendMessageToMcServer(data) {

        try {

            const sentdata = {
                message: data
            }

          const request = await fetch('http://localhost:8000/sendmessage', {
                method: 'POST',
                headers: {
                    "Content-Type": "application/json",
                }, 
                body: JSON.stringify(sentdata),
            })

            console.log(request)
        } catch (error) {
            console.log('Fel' + error )
        }


    }

    async handleMcChatToSocket(req, res, next) {
        console.log('test')
        console.log(req.body)
        res.status(200).json({message: 'Det sickades till servern'})


        


    }
}