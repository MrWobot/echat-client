import UrlParameters from '../urls/UrlParameters';
import EChatUrls from '../urls/EChatUrls';
import eventEnable from '../core/eventEnable';
import isNullOrUndefined from '../core/isNullOrUndefined';
import TicketedSender from '../core/TicketedSender';
import WebsocketWrapper from './WebsocketWrapper';
import Constants from '../constants/Generated';
import IAT from '../authentication/IAT';
import RunningMode from '../RunningMode';
import IATTokenHelper from '../authentication/IATTokenHelper';
import {
		MessageTypes, IATAuthenticateRequest, IATAuthenticateResponse, 
		AttemptEnterRoomMessage, ScheduledMaintenance, EnteredRoomMessage, FailedEnterRoomMessage,
		SendChatRoomMessageRequest, SendMessageResponse, ChatRoomRefreshRequest, ChatRoomRefreshResponse, 
		UserJoinedMessage, UserLeftMessage, UserCameOnlineMessage, UserWentOfflineMessage, ClientMessage,
		LoadMessagesHistoryRequest, LoadMessagesHistoryResponse,
		Mention, DeleteMessagesRequest, DeleteMessagesResponse, DeletedMessages, ModifyMessage, 
		ReactToMessage, UnreactToMessage, SuccessTicketedResponse, 
		UpdateChatRoomInfoRequest, UpdateChatRoomInfoResponse, UpdateToChatRoomInfo,
		UploadChatRoomPictureRequest, UploadMultimediaResponse, MultimediaStatusUpdate,
		UploadMessagePictureRequest, DeletePendingUserMultimediaItem,
		UploadMessageVideoRequest,
		GetAdministratorsRequest, GetAdministratorsResponse,
		SetAdministratorRequest, SetAdministratorResponse,
		RemoveAdministratorRequest, RemoveAdministratorResponse,
		UsernameSearchSearchRequest, UsernameSearchSearchResponse,
		SetAdministrator, RemoveAdministrator,
		BanUserRequest, BanUserResponse,
		UnbanUserRequest, UnbanUserResponse
	} from '../messages';
const TIMEOUT_TICKETED= RunningMode.isDevelopment?1000000:10000;
const PING_INTERVAL=1000*60;
export default class EChatRoomAPI{
	constructor({conversationId, password}){
		this._conversationId = conversationId;
		this._password = password;
		eventEnable(this);
		this.retryJoin = this.retryJoin.bind(this);
		this.dispose = this.dispose.bind(this);
		this.sendMessage = this.sendMessage.bind(this);
		this._dispatchOpened = this._dispatchOpened.bind(this);
		this._get_TicketedRequestResponse = this._get_TicketedRequestResponse.bind(this);
		this._handleMessage = this._handleMessage.bind(this);
		this._ping = this._ping.bind(this);
		this._send = this._send.bind(this);
		this._getUrl = this._getUrl.bind(this);
		/*{conversationId, indexFrom}*/
		this.usernameSearchSearch = this._get_TicketedRequestResponse(UsernameSearchSearchRequest, UsernameSearchSearchResponse);
		this.loadMessagesHistory=this._get_TicketedRequestResponse(
			LoadMessagesHistoryRequest, LoadMessagesHistoryResponse);
		//this._refresh=EChatRoomAPI._get_TicketedRequestResponse(ChatRoomRefreshRequest, ChatRoomRefreshResponse);
		this.getAdministrators=this._get_TicketedRequestResponse(GetAdministratorsRequest, GetAdministratorsResponse);
		this.setAdministrator=this._get_TicketedRequestResponse(SetAdministratorRequest, SetAdministratorResponse);
		this.removeAdministrator=this._get_TicketedRequestResponse(RemoveAdministratorRequest, RemoveAdministratorResponse);
		this.banUser = this._get_TicketedRequestResponse(BanUserRequest, BanUserResponse);
		this.unbanUser = this._get_TicketedRequestResponse(UnbanUserRequest, UnbanUserResponse);
		this._sendMessage=this._get_TicketedRequestResponse(SendChatRoomMessageRequest, SendMessageResponse);
		this._iatAuthenticate=this._get_TicketedRequestResponse(IATAuthenticateRequest, IATAuthenticateResponse);
		this._sendTicketed = this._sendTicketed.bind(this);
		this._websocketOpened = this._websocketOpened.bind(this);
		this._websocketClosed = this._websocketClosed.bind(this);
		this._iatAuthenticateFailed = this._iatAuthenticateFailed.bind(this);
		this._iatAuthenticateSucceeded = this._iatAuthenticateSucceeded.bind(this);
		this.attemptEnterRoom = this.attemptEnterRoom.bind(this);
		this.deleteMessages = this._get_TicketedRequestResponse(DeleteMessagesRequest, DeleteMessagesResponse);
		this.modifyMessage = this._get_TicketedRequestResponse(ModifyMessage, SuccessTicketedResponse);
		this.updateChatRoomInfo = this._get_TicketedRequestResponse(UpdateChatRoomInfoRequest, UpdateChatRoomInfoResponse);
		this.reactToMessage = this._get_sendNoResponse(ReactToMessage);
		this.unreactToMessage = this._get_sendNoResponse(UnreactToMessage);
		this.uploadChatRoomPicture = this._get_TicketedRequestResponse(UploadChatRoomPictureRequest, UploadMultimediaResponse);
		this.uploadMessagePicture = this._get_TicketedRequestResponse(UploadMessagePictureRequest, UploadMultimediaResponse);
		this.uploadMessageVideo = this._get_TicketedRequestResponse(UploadMessageVideoRequest, UploadMultimediaResponse);
		
		this.deletePendingUserMultimedia = this._get_sendNoResponse(DeletePendingUserMultimediaItem);
		this._websocketWrapper = new WebsocketWrapper({
			getUrl:this._getUrl, automaticReconnect:true
		});
		this._websocketWrapper.addEventListener('message', this._handleMessage);
		this._websocketWrapper.addEventListener('opened', this._websocketOpened);
		this._websocketWrapper.addEventListener('closed', this._websocketClosed);
		setInterval(this._ping, PING_INTERVAL);
		window.roomWebSocket = ()=>this._websocketWrapper._websocket;//TODO remove
	}
	retryJoin(){
		this._websocketWrapper.reconnect();
	}
	sendMessage({chatRoomMessage}){
		return this._sendMessage({chatRoomMessage});
	}
	_getUrl(){
		return `${EChatUrls.roomWebSocketServer}?${Constants.Parameters.CONVERSATION_ID}=${this._conversationId}&${Constants.Parameters.INTERSERVER_AUTHENTICATION_TOKEN}=${IAT.get()}&${Constants.Parameters.ROOM_PASSWORD}=${this._password}`;
	}
	_dispatchOpened(){
		this.dispatchEvent({type:'opened'});
	}
	_get_TicketedRequestResponse(requestMessageClass, responseMessageClass){
		return (jObjectRequest)=>{
			return new Promise((resolve, reject)=>{
					console.log('ticketed request was ');
				const jObjectRequestRaw = requestMessageClass.toJSON(jObjectRequest);
					console.log(jObjectRequestRaw);
				this._sendTicketed(jObjectRequestRaw)
				.then(jObjectResponseRaw=>{
					console.log('ticketed response was ');
					console.log(jObjectRequestRaw);
					const response = responseMessageClass.fromJSON(jObjectResponseRaw);
					resolve(response);
				}).catch(reject);
			});
		};
	}
	_handleMessage({message}){
		switch(message[MessageTypes.type]){
			case MessageTypes.clientMessage:
				message = ClientMessage.fromJSON(message);
				message.type = 'message';
				break;
			case MessageTypes.chatRoomUserCameOnline:
				message = UserCameOnlineMessage.fromJSON(message);
				message.type = 'userCameOnline';
				break;
			case MessageTypes.chatRoomUserWentOffline:
				message = UserWentOfflineMessage.fromJSON(message);
				message.type = 'userWentOffline';
				break;
			case MessageTypes.chatRoomUserJoined:
				message = UserJoinedMessage.fromJSON(message);
				message.type = 'userJoined';
				break;
			case MessageTypes.chatRoomUserLeft:
				message = UserLeftMessage.fromJSON(message);
				message.type = 'userLeft';
				break;
			case MessageTypes.chatFailedEnterRoom:
				message = FailedEnterRoomMessage.fromJSON(message);
				message.type = 'failedEnterRoom';
				break;
			case MessageTypes.chatEnteredRoom:
				message = EnteredRoomMessage.fromJSON(message);
				message.type = 'enteredRoom';
				break;
			case MessageTypes.chatDeleteMessages:
				message = DeletedMessages.fromJSON(message);
				message.type = 'deletedMessages';
				break;
			case MessageTypes.chatModifyMessage:
				message = ModifyMessage.fromJSON(message);
				message.type = 'modifiedMessage';
				break;
			case MessageTypes.chatReactToMessage:
				message = ReactToMessage.fromJSON(message);
				message.type = 'reactToMessage';
				break;
			case MessageTypes.chatUnreactToMessage:
				message = UnreactToMessage.fromJSON(message);
				message.type = 'unreactToMessage';
				break;
			case MessageTypes.chatUpdateRoomInfo:
				message = UpdateToChatRoomInfo.fromJSON(message);
				message.type = 'updateToChatRoomInfo';
				break;
			case MessageTypes.multimediaStatusUpdate://TODO still needed?
				message = MultimediaStatusUpdate.fromJSON(message);
				message.type = 'multimediaStatusUpdate';
				break;
			case MessageTypes.chatSetAdministrator://TODO still needed?
				message = SetAdministrator.fromJSON(message);
				message.type = 'setAdministrator';
				break;
			case MessageTypes.chatRemoveAdministrator://TODO still needed?
				message = RemoveAdministrator.fromJSON(message);
				message.type = 'removeAdministrator';
				break;
			default:
				return;
		}
		this.dispatchEvent(message);
	}
	_ping(){
		try{
			this._send({[MessageTypes.type]:MessageTypes.ping});
		}catch{}
	}
	_send(msg){
		//console.log(msg);
		this._websocketWrapper.whenInitialized().then(()=>{
			this._websocketWrapper.send(msg);
		}).catch(console.error);
	}
	_sendTicketed(msg){
		return new Promise((resolve, reject)=>{
			msg=msg||{};
			this._websocketWrapper.whenInitialized().then(()=>{
				TicketedSender.send({socket:this._websocketWrapper, msg:msg, timeoutMs:TIMEOUT_TICKETED})
				.then(resolve).catch(reject);
			}).catch(reject);
		});
	}
	_get_sendNoResponse(messageClass){
		return (jObjectRequest)=>{
			const jObjectRequestRaw = messageClass.toJSON(jObjectRequest);				
			return this._websocketWrapper.whenInitialized().then(()=>{
				this._websocketWrapper.send(jObjectRequestRaw);
			});
		};
	}
	_websocketOpened(){
		const iat = IAT.get();
		if(isNullOrUndefined(iat)){
			throw new Error('should in theory never happen but may be overlooking something');
		}
		this._iatAuthenticate(IATTokenHelper.split(iat)).then((response)=>{
			const successful = (!isNullOrUndefined(response.userId))
				&&(response.userId!==0);
			(successful?this._iatAuthenticateSucceeded:this._iatAuthenticateFailed)();
		})
		.catch(console.error);
	}
	_websocketClosed(){
		
	}
	_iatAuthenticateFailed(){
		console.error('IAT FAILED');
		this.dispatchEvent({type:'iatFailed',});
	}
	_iatAuthenticateSucceeded(){
		this.attemptEnterRoom({});
	}
	attemptEnterRoom({password}){
		this._send(AttemptEnterRoomMessage.toJSON({password}));
	}
	dispose(){
		this._websocketWrapper.dispose();
	}
}