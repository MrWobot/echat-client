import eventEnable from '../core/eventEnable';
export default class WebRTCDataChannel{
	constructor({initiatorElseResponder, sendOffer, sendAnswer, sendICECandidate,
		stunCredentials, turnCredentials}){
		eventEnable(this);
		this._initiatorElseResponder = initiatorElseResponder;
		this._callbackSendAnswer = sendAnswer;
		this._callbackSendICECandidate = sendICECandidate;
		this._callbackSendOffer = sendOffer;
		this._isOpen=false;
		
		this.connect= this.connect.bind(this);
		this.dispose= this.dispose.bind(this);
		this.sendMessage= this.sendMessage.bind(this);
		this.gotAnswer= this.gotAnswer.bind(this);
		this.gotICECandidate= this.gotICECandidate.bind(this);
		this.gotOffer= this.gotOffer.bind(this);
		this._handleAddCandidateSuccess= this._handleAddCandidateSuccess.bind(this);
		this._handleClose= this._handleClose.bind(this);
		this._handleError= this._handleError.bind(this);
		this._handleOpen= this._handleOpen.bind(this);
		this._handleReceiveMessage= this._handleReceiveMessage.bind(this);
		this._receiveChannelCallback= this._receiveChannelCallback.bind(this);
		this._sendICECandidate= this._sendICECandidate.bind(this);
		this._sendOffer= this._sendOffer.bind(this);
		this._whenBufferedAmountLessThanLowThreshold= this._whenBufferedAmountLessThanLowThreshold.bind(this);
		
		var stunTurnCredentials;
		const noStunCredentials = !stunCredentials,
			noTurnCredentials = !turnCredentials;
		if(noStunCredentials){
			console.log('WARNING. No STUN credentials provided');
			stunTurnCredentials = turnCredentials;
		}
		if(noTurnCredentials){
			console.log('WARNING. No TURN credentials provided');
			stunTurnCredentials = stunCredentials;
		}
		else{
			if(!noStunCredentials)
				stunTurnCredentials = stunCredentials.concat(turnCredentials);
		}
		this._rTCPeerConnection = new RTCPeerConnection({
			iceServers: stunTurnCredentials
		});
		
		this._rTCPeerConnection.onerror = this._handleError;
		this._rTCPeerConnection.onicecandidate = this._sendICECandidate;
	}
	get isOpen(){
		return this._isOpen;
	}
	//Should only get created when the bridge through server between clients is in place ready.
	//no need for connect method and create rtcpeerconnection in constructor.
	connect(){
		if(!this._initiatorElseResponder)
			throw new Error('Only call connect on initiator');
		this._rTCDataChannel = this._rTCPeerConnection.createDataChannel("channel");
		const rTCDataChannel = this._rTCDataChannel;
		rTCDataChannel.bufferedAmountLowThreshold=16384;
		rTCDataChannel.onmessage = this._handleReceiveMessage;
		rTCDataChannel.onopen = this._handleOpen;
		rTCDataChannel.onclose = this._handleClose;
		rTCDataChannel.onerror = this._handleError;
		this._sendOffer();
	}
	dispose(){
		try{
			this._rTCDataChannel.close();
		}
		catch(err){console.log(err);}
		try{
			this._rTCPeerConnection.close();
		}
		catch(err){console.log(err);}
	}
	gotAnswer(answer){
		if(!this._initiatorElseResponder)
			throw new Error('Only call connect on initiator');
		this._rTCPeerConnection.setRemoteDescription(new RTCSessionDescription(answer))
		.catch(this._handleError);
	}
	gotICECandidate(candidate){
		const ice = new RTCIceCandidate(candidate);
		this._rTCPeerConnection.addIceCandidate(ice)
			.then(this._handleAddCandidateSuccess)
			.catch(this._handleError);
	}
	gotOffer(offer){
		if(this._initiatorElseResponder)
			throw new Error('Got offer on initiator. This isn\'t right');
		this._rTCPeerConnection.ondatachannel = this._receiveChannelCallback;
		const rTCPeerConnection = this._rTCPeerConnection;
		rTCPeerConnection.setRemoteDescription(new RTCSessionDescription(offer))
		.then(()=>{
			return rTCPeerConnection.createAnswer();
		})
		.then((answer)=>{
			return rTCPeerConnection.setLocalDescription(answer)
			.then(()=>{
				this._callbackSendAnswer(answer);
			});
		}).catch(this._handleError);
	}
	sendMessage(message){
		const rTCDataChannel = this._rTCDataChannel;
		if(rTCDataChannel.bufferedAmount<rTCDataChannel.bufferedAmountLowThreshold){
			rTCDataChannel.send(message);
			return Promise.resolve();
		}
		return this._whenBufferedAmountLessThanLowThreshold(rTCDataChannel).
		then(()=>rTCDataChannel.send(message)).catch(this._handleError);
	}
	_handleAddCandidateSuccess() {
		
	}
	_handleClose(e){
		this._isOpen = false;
		this.dispatchEvent({type:'close'});
	}
	_handleError(e){
		if(e.error)e=e.error;
		console.error(e);
		if(!this.hasOneOrMoreEventListenersForType('error'))
			console.error(e);
		else
			this.dispatchEvent({type:'error', error:e});
	}
	_handleOpen(e){
		this._isOpen = true;
		this.dispatchEvent({type:'open'});
	}
	_handleReceiveMessage(e){
		this.dispatchEvent({type:'message', data:e.data});
	}
	_receiveChannelCallback(event) {
		this._rTCDataChannel = event.channel;
		this._rTCDataChannel.onmessage = this._handleReceiveMessage;
		this._rTCDataChannel.onopen = this._handleOpen;
		this._rTCDataChannel.onclose = this._handleClose;
		this._rTCDataChannel.onerror = this._handleError;
	}
	_sendICECandidate(e){
		if(!e.candidate){
			return;
		}
		this._callbackSendICECandidate(e.candidate);
	}
	_sendOffer(){
		const rTCPeerConnection = this._rTCPeerConnection;
		rTCPeerConnection.createOffer()
		.then((offer)=>{
			return rTCPeerConnection.setLocalDescription(offer);
		})
		.then(()=>{
			this._callbackSendOffer(rTCPeerConnection.localDescription);
		}).catch(this._handleError);
	}
	_whenBufferedAmountLessThanLowThreshold(rTCDataChannel){
		return new Promise((resolve, reject)=>{
			let interval;
			interval = setInterval(()=>{
				if(rTCDataChannel.bufferedAmount>rTCDataChannel.bufferedAmountLowThreshold)return;
				clearInterval(interval);
				resolve();
			}, 10);
		});
	}
}