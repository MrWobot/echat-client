import Urls from '../urls/Urls';
import eventEnable from '../core/eventEnable';
import GroupedCallbacks from '../core/GroupedCallbacks';
import TicketedSender from '../core/TicketedSender';
import isNullOrUndefined from '../core/isNullOrUndefined';
import debug from '../core/debug';
const DELAY_CONSECUTIVE_RECONNECT = 10000;
const TEST_THROTTLE_DELAY = 0*1000;
const READY_STATE={CONNECTING:0, OPEN:1, CLOSING:2, CLOSED:3};
export default class WebsocketWrapper
{
	constructor({getUrl, automaticReconnect}){
		this._getUrl = getUrl;
		this._automaticReconnect = isNullOrUndefined(automaticReconnect)?true:automaticReconnect;
		this._nReconnectTriesWithoutOpen = 0;
		eventEnable(this);
		this.send = this.send.bind(this);
		this.whenInitialized = this.whenInitialized.bind(this);
		this.dispose= this.dispose.bind(this);
		this.setOpenParameter = this.setOpenParameter.bind(this);
		this._addParameters = this._addParameters.bind(this);
		this._handleOpened = this._handleOpened.bind(this);
		this._handleMessage = this._handleMessage.bind(this);
		this._handleError = this._handleError.bind(this);
		this._handleClose = this._handleClose.bind(this);
		this._createWebsocket = this._createWebsocket.bind(this);
		this._wentOnline = this._wentOnline.bind(this);
		this._scheduleReconnectAttempt = this._scheduleReconnectAttempt.bind(this);
		this._removeEventsFromCurrentWebsocketThenClose = this._removeEventsFromCurrentWebsocketThenClose.bind(this);
		this._determineDelayBeforeReconnect = this._determineDelayBeforeReconnect.bind(this);
		this._groupedCallbacksOpened = new GroupedCallbacks();
		window.addEventListener('online', this._wentOnline);
		this._createWebsocket();
	}
	dispose(){
		this._disposed = true;
		this._removeEventsFromCurrentWebsocketThenClose();
		this._websocket = null;
	}
	setOpenParameter(key, value){
		if(isNullOrUndefined(this._openParameters)) 
			this._openParameters = new Map();
		this._openParameters.set(key, value);
	}
	send(jObject){
		//setTimeout(()=>{
			console.log('SENT: '+JSON.stringify(jObject));
			this._websocket.send(JSON.stringify(jObject));
		//}, TEST_THROTTLE_DELAY);
	}
	whenInitialized(){
		return new Promise((resolve, reject)=>{
			if(this._websocket&&(this._websocket.readyState===READY_STATE.OPEN))
			{
				resolve();
				return;
			}
			this._groupedCallbacksOpened
				.then(resolve).catch(reject);
		});
	}
	reconnect(){
		this._createWebsocket();
	}
	_removeEventsFromCurrentWebsocketThenClose(){
		const w = this._websocket;
		if(!w)return;
		w.removeEventListener('open', this._handleOpened);
		w.removeEventListener('close', this._handleClose);
		w.removeEventListener('message', this._handleMessage);
		w.removeEventListener('error', this._handleError);	
		//console.log('CALLED CLOSE');
		//console.log(new Error().stack);
		w.close();
	}
	_createWebsocket(){
		//console.log('CREATE WEBSOCKET');
		//console.log(new Error().stack);
		this._removeEventsFromCurrentWebsocketThenClose();
		//console.log('past	');
		if(this._disposed)return;
		//console.log('past dispose');
		const withUrl =(url)=>{
			//console.log('withUr');
			//console.log(url);
			this._removeEventsFromCurrentWebsocketThenClose();
			if(this._disposed)return;
			this._lastAttemptedConnectAt = new Date().getTime();
			this._websocket = new WebSocket(this._addParameters(url));
			this._websocket.addEventListener('open', this._handleOpened);
			this._websocket.addEventListener('close', this._handleClose);
			this._websocket.addEventListener('message', this._handleMessage);
			this._websocket.addEventListener('error', this._handleError);
		};
		const run = ()=>Promise.resolve(this._getUrl())
			.then(withUrl)
			.catch(console.error);
		this._scheduleReconnectAttempt(run);
	}
	_addParameters(url){
		if(isNullOrUndefined(this._openParameters))
			return url;
		var firstAnd = true;
		if(url.indexOf('?')<0){
			url+='?';
		}
		else{
			
			if(url.indexOf('&')>0)
				firstAnd = false;
		}
		this._openParameters.forEach((value, key)=>{
			if(firstAnd)firstAnd = false;
			else url+='&';
			url+=key;
			if(!isNullOrUndefined(value))
			{
				url+='=';
				url+=value;
			}
		});
		return url;
	}
	_handleOpened(e){
		this._nReconnectTriesWithoutOpen=0;
		this._groupedCallbacksOpened.doThen();
		this.dispatchEvent({type:'opened'});
		if(this._beenOpen){
			this.dispatchEvent({type:'reconnected'});
		}
		this._beenOpen = true;
	}
	_handleMessage(e){
		const jObject = JSON.parse(e.data);
		//setTimeout(()=>{
			console.log('RECEIVED: '+e.data);
			this.dispatchEvent({type:'message', message:jObject});
		//}, TEST_THROTTLE_DELAY);
	}
	_handleClose(e){
		//console.log('handle close');
		//console.log(this._automaticReconnect);
		if(this._disposed||(!this._automaticReconnect))return;
		this._createWebsocket();
		this.dispatchEvent({type:'closed'});
	}
	_handleError(e){
		console.error(e);
	}
	_scheduleReconnectAttempt(run){
		//console.log('_scheduleReconnectAttempt');
		if(this._cancelScheduledReconnectAttempt){
			this._cancelScheduledReconnectAttempt();
		}
		let cancelled = false;
		this._cancelScheduledReconnectAttempt = ()=>cancelled = true;
		setTimeout(()=>{
			if(cancelled)return;
			//console.log('calling run');
			run();
		}, this._determineDelayBeforeReconnect());
	}
	_determineDelayBeforeReconnect(){
		//console.log('_determineDelayBeforeReconnect');
		if(isNullOrUndefined(this._lastAttemptedConnectAt)){
			//console.log('delay: 0');
			return 0;
		}
		let delay = DELAY_CONSECUTIVE_RECONNECT -
			(new Date().getTime()- this._lastAttemptedConnectAt);
		if(delay<0)
			delay = 0;
			//console.log('delay: '+delay);
		return delay;
	}
	_wentOnline(){
		const {readyState}=this._websocket;
		if(readyState===READY_STATE.CONNECTING||readyState===READY_STATE.OPEN)
			return;
		if(this._cancelScheduledReconnectAttempt){
			this._cancelScheduledReconnectAttempt();
			this._cancelScheduledReconnectAttempt = null;
		}
		this._createWebsocket();
	}
}
