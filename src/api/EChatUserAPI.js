import UrlParameters from '../urls/UrlParameters';
import EChatUrls from '../urls/EChatUrls';
import eventEnable from '../core/eventEnable';
import Storage from '../core/Storage';
import isNullOrUndefined from '../core/isNullOrUndefined';
import TicketedSender from '../core/TicketedSender';
import Constants from '../constants/Generated';
//import DeviceIdentifierHelper from '../state/DeviceIdentifierHelper';
import WebsocketWrapper from './WebsocketWrapper';
import RunningMode from '../RunningMode';
import {GetPublicUserProfileSummarysRequest, GetPublicUserProfileSummarysResponse, 
	GetMyUserProfileRequest,AssociateRquest,AssociateRquestUserProfileSummary,
	AssociateRquestUserProfileSummarys,AssociateUpdate,
	DoNotHavePermissionMessage,
	/*NewTokenMessage,*/UserProfile,UserProfileForMeToSeeOnAnotherUser,
	UserProfileSummary,UserProfileSummarysForMeToSeeOnAnotherUser,AcceptRequestRequest,
	CancelSentRequestRequest,CounterRequestRequest,DowngradeAssociateRequest,AlterAssociationRequest,
	GetAnotherUsersAssociatesUserProfileSummarysRequest,
	GetMyAssociatesProfileSummariesRequest,GetMyReceivedRequests,GetMySentRequests,
	GetUserProfileRequest,InviteAssociateRequest,LogInRequest,LogInGuestRequest,
	LogOutRequest,ModifySnippetRequest,ModifyUserProfileRequest,RegisterRequest,
	RejectRequestRequest,RemoveAssociateRequest,RequestAssociateRequest,
	AuthenticateResponse,GenericTicketedResponse,
	GetMyAssociatesProfileSummariesResponse,InviteAssociateResponse,
	LogOutResponse,TokenAuthenticationResult,EmptyResult,GetDeviceStateResult,
	MessageTypes, TicketedMessageType, SendMessageRequest, SendMessageResponse, 
	ClientMessage, GetPmConversationRequest,
	LoadMessagesHistoryRequest, LoadMessagesHistoryResponse,
	AuthenticateWithTokenRequest, GetConversationSnapshotsRequest, 
	GetConversationSnapshotsResponse, 
	UploadProfilePictureRequest,
	UploadMultimediaResponse, UpdateProfilePictureMetadataRequest, 
	DeleteUserProfilePictureRequest, UserMultimediaMetadataUpdate, 
	MultimediaDelete, GenericMultimediaResponse,
	UserQuadTreeGetRequest, UserQuadTreeGetResponse,
	UserQuadTreeGetNEntriesRequest, UserQuadTreeGetNEntriesResponse,
	UsernameSearchSearchRequest, UsernameSearchSearchResponse,
	SuccessTicketedResponse, GetUserIgnoresRequest, 
	GetUserIgnoresResponse, IgnoreUserRequest,
	UnignoreUserRequest,
	IgnoredUser, UnignoredUser,
	GetMentionsRequest, GetMentionsResponse,
	AddOrUpdateMention, DeleteMessagesRequest, DeleteMessagesResponse, DeletedMessages, ModifyMessage, 
	ReactToMessage, UnreactToMessage, GetUserRoomsRequest, GetUserRoomsResponse,
	ModifyUserRoomsRequest, GetRoomSummarysRequest, GetRoomSummarysResponse,
	CreateRoomRequest, CreateRoomResponse, ModifyUserRooms, MultimediaStatusUpdate,
	UploadPmMessagePictureRequest, UploadPmMessageVideoRequest, DeletePendingUserMultimediaItem,
	GetWallConversationRequest, GetWallCommentsConversationRequest, GetConversationIdResponse,
	RemoveUserFromActiveConversationsRequest, 
	RoomInviteRequest,  RoomInviteResponse,
	AcceptRoomInviteRequest, AcceptRoomInviteResponse,
	RejectRoomInviteRequest,
	CancelRoomInviteRequest, 
	GetMyReceivedInvitesRequest, GetMyReceivedInvitesResponse,
	GetMySentInvitesRequest, GetMySentInvitesResponse,
	LeaveRoomRequest, LeaveRoomResponse, RemoveRoomInvite, AddRoomInvite,
	SearchRoomsRequest, SearchRoomsResponse,
	SearchToPredictTagRequest, SearchToPredictTagResponse,
	SearchTagsMultipleScopeTypesRequest, SearchTagsMultipleScopeTypesResponse,
	FetchIndividualMessagesRequest, FetchIndividualMessagesResponse,
	ResetPasswordByEmailRequest, ResetPasswordByEmailResponse,
	FlagRequest, FlagResponse,
	ClearUserNotificationRequest, ClearUserNotificationResponse,
	SetSeenMessage, SetSeenMention, UserNotificationUpdate,
	GetAllAssociateEntriesRequest, GetAllAssociateEntriesResponse
} from '../messages';
	
const TIMEOUT_TICKETED= RunningMode.isDevelopment?1000000:10000;
let _instance;
export default class EChatUserAPI{
	static initialize(){
		if(_instance) throw new Error('Already initialized');
		_instance = new EChatUserAPI();
		return _instance;
	}
	static get instance(){
		if(isNullOrUndefined(_instance))
			throw new Error('Not initialized');
		return _instance;
	}
	constructor(){
		eventEnable(this);
		this._handleMessage = this._handleMessage.bind(this);
		this.authenticateWithToken = this.authenticateWithToken.bind(this);
		this.logInGuest = this.logInGuest.bind(this);
		this.logIn = this.logIn.bind(this);
		this.logOut = this.logOut.bind(this);
		this.register = this.register.bind(this);
		this.resetPasswordByEmail = this._get_TicketedRequestResponse(ResetPasswordByEmailRequest, ResetPasswordByEmailResponse);
		this.flag = this._get_TicketedRequestResponse(FlagRequest, FlagResponse);
		this.clearUserNotification = this._get_TicketedRequestResponse(ClearUserNotificationRequest, ClearUserNotificationResponse);
		this.setSeenMessage = this._get_sendNoResponse(SetSeenMessage);
		this.searchToPredictTag = this._get_TicketedRequestResponse(SearchToPredictTagRequest, SearchToPredictTagResponse);
		this.setSeenMention = this._get_sendNoResponse(SetSeenMention);
		
		this.searchRooms = this._get_TicketedRequestResponse(
			SearchRoomsRequest, SearchRoomsResponse);
		this.roomInvite = this._get_TicketedRequestResponse(
			RoomInviteRequest, RoomInviteResponse);
		this.acceptRoomInvite = this._get_TicketedRequestResponse(
			AcceptRoomInviteRequest, AcceptRoomInviteResponse);
		this.leaveRoom = this._get_TicketedRequestResponse(
			LeaveRoomRequest, LeaveRoomResponse);
		this.rejectRoomInvite = this._get_TicketedRequestResponse(
			RejectRoomInviteRequest, SuccessTicketedResponse);
		this.cancelRoomInvite = this._get_TicketedRequestResponse(
			CancelRoomInviteRequest, SuccessTicketedResponse);
		this.getMyReceivedInvites = this._get_TicketedRequestResponse(
			GetMyReceivedInvitesRequest, GetMyReceivedInvitesResponse);
		this.getMySentInvites = this._get_TicketedRequestResponse(
			GetMySentInvitesRequest, GetMySentInvitesResponse);
			
		this.removeUserFromActiveConversations = this._get_sendNoResponse(
			RemoveUserFromActiveConversationsRequest);
		this.getRoomSummarys = this._get_TicketedRequestResponse(
			GetRoomSummarysRequest, GetRoomSummarysResponse);
		this.getUserRooms = this._get_TicketedRequestResponse(
			GetUserRoomsRequest, GetUserRoomsResponse);
		this.modifyUserRooms = this._get_TicketedRequestResponse(
			ModifyUserRoomsRequest, SuccessTicketedResponse);
		this.createRoom = this._get_TicketedRequestResponse(CreateRoomRequest, CreateRoomResponse);
		
		this.getMentions = this._get_TicketedRequestResponse(GetMentionsRequest, GetMentionsResponse);
		//used for pm's
		this.getWallConversation = this._get_TicketedRequestResponse(
			GetWallConversationRequest, GetConversationIdResponse);
		this.getWallCommentsConversation = this._get_TicketedRequestResponse(
			GetWallCommentsConversationRequest, GetConversationIdResponse);
		this.getPmConversation = this.getPmConversation.bind(this);
		this.loadMessagesHistory = this._get_TicketedRequestResponse(
			LoadMessagesHistoryRequest, LoadMessagesHistoryResponse);
		this.deleteMessages = this._get_TicketedRequestResponse(DeleteMessagesRequest, SuccessTicketedResponse);
		this.modifyMessage = this._get_TicketedRequestResponse(ModifyMessage, DeleteMessagesResponse);
		this.reactToMessage = this._get_sendNoResponse(ReactToMessage);
		this.unreactToMessage = this._get_sendNoResponse(UnreactToMessage);
		
		this.uploadMessagePicture = this._get_TicketedRequestResponse(UploadPmMessagePictureRequest, UploadMultimediaResponse);
		this.uploadMessageVideo = this._get_TicketedRequestResponse(UploadPmMessageVideoRequest, UploadMultimediaResponse);
		this.deletePendingUserMultimedia  = this._get_sendNoResponse(DeletePendingUserMultimediaItem);
		
		this.userQuadTreeGet = this._get_TicketedRequestResponse(UserQuadTreeGetRequest, UserQuadTreeGetResponse);
		this.userQuadTreeGetNEntries = this._get_TicketedRequestResponse(UserQuadTreeGetNEntriesRequest, UserQuadTreeGetNEntriesResponse);
		
		this.getUserIgnores = this._get_TicketedRequestResponse(GetUserIgnoresRequest, GetUserIgnoresResponse);
		this.ignoreUser = this._get_TicketedRequestResponse(IgnoreUserRequest, SuccessTicketedResponse);
		this.unignoreUser = this._get_TicketedRequestResponse(UnignoreUserRequest, SuccessTicketedResponse);
		
		this.getPublicUserProfileSummarys = this.getPublicUserProfileSummarys.bind(this);
		this.getMyAssociatesProfileSummaries = this.getMyAssociatesProfileSummaries.bind(this);
		this.getAnotherUsersAssociatesUserProfileSummarys = this.getAnotherUsersAssociatesUserProfileSummarys.bind(this);
		
		this.removeAssociate = this.removeAssociate.bind(this);
		this.downgradeAssociation = this.downgradeAssociation.bind(this);
		this.cancelSentRequest = this.cancelSentRequest.bind(this);
		this.rejectRequest = this.rejectRequest.bind(this);
		this.counterRequest = this.counterRequest.bind(this);
		this.acceptRequest = this.acceptRequest.bind(this);
		this.requestAssociate = this.requestAssociate.bind(this);
		this.inviteAssociate = this.inviteAssociate.bind(this);
		
		this.getUserProfile = this.getUserProfile.bind(this);
		this.getMyUserProfile = this.getMyUserProfile.bind(this);
		this.modifyUserProfile = this.modifyUserProfile.bind(this);
		this.getMyReceivedRequests = this.getMyReceivedRequests.bind(this);
		this.getMySentRequests = this.getMySentRequests.bind(this);
		this.getAllAssociateEntries = this._get_TicketedRequestResponse(GetAllAssociateEntriesRequest, GetAllAssociateEntriesResponse);
		this._get_TicketedRequestResponse = this._get_TicketedRequestResponse.bind(this);
		this._get_TicketedRequestGenericTicketedResponse = this._get_TicketedRequestGenericTicketedResponse.bind(this);
		this._sendTicketed = this._sendTicketed.bind(this);
		this._dispatchDoNotHavePermission = this._dispatchDoNotHavePermission.bind(this);
		this._dispatchTokenAuthenticated = this._dispatchTokenAuthenticated.bind(this);
		this._dispatchDisconnected = this._dispatchDisconnected.bind(this);
		this._dispatchConnected = this._dispatchConnected.bind(this);
		this._dispatchReconnected = this._dispatchReconnected.bind(this);

		this._logInGuest=this._get_TicketedRequestResponse(LogInGuestRequest, AuthenticateResponse);
		this._logIn=this._get_TicketedRequestResponse(LogInRequest, AuthenticateResponse);
		this._logOut=this._get_TicketedRequestResponse(LogOutRequest, LogOutResponse);
		this._register=this._get_TicketedRequestResponse(RegisterRequest, AuthenticateResponse);
		
		
		this.sendMessage=this._get_TicketedRequestResponse(SendMessageRequest, SendMessageResponse);
		this._getPmConversation=this._get_TicketedRequestResponse(
			GetPmConversationRequest, GetConversationIdResponse);
		this.getConversationSnapshots=this._get_TicketedRequestResponse(
			GetConversationSnapshotsRequest, GetConversationSnapshotsResponse);
		
		this.uploadProfilePicture = this._get_TicketedRequestResponse(UploadProfilePictureRequest, UploadMultimediaResponse);
		this.updateProfilePictureMetadata = this._get_TicketedRequestResponse(UpdateProfilePictureMetadataRequest, GenericMultimediaResponse);
		this.deleteProfilePicture = this._get_TicketedRequestResponse(DeleteUserProfilePictureRequest, GenericMultimediaResponse);
		
		this.usernameSearchSearch = this._get_TicketedRequestResponse(UsernameSearchSearchRequest, UsernameSearchSearchResponse);
		
		this.alterAssociation=this._get_TicketedRequestGenericTicketedResponse(AlterAssociationRequest, SuccessTicketedResponse);
		this._getPublicUserProfileSummarys=this._get_TicketedRequestGenericTicketedResponse(GetPublicUserProfileSummarysRequest, GetPublicUserProfileSummarysResponse);
		this._getMyAssociatesProfileSummaries=this._get_TicketedRequestGenericTicketedResponse(GetMyAssociatesProfileSummariesRequest, GetMyAssociatesProfileSummariesResponse);
		this._getAnotherUsersAssociatesUserProfileSummarys=this._get_TicketedRequestGenericTicketedResponse(GetAnotherUsersAssociatesUserProfileSummarysRequest, UserProfileSummarysForMeToSeeOnAnotherUser);
		this._removeAssociate=this._get_TicketedRequestGenericTicketedResponse(RemoveAssociateRequest, EmptyResult);
		this._downgradeAssociation=this._get_TicketedRequestGenericTicketedResponse(DowngradeAssociateRequest, EmptyResult);
		this._getUserProfile=this._get_TicketedRequestGenericTicketedResponse(GetUserProfileRequest, UserProfileForMeToSeeOnAnotherUser);
		this._getMyUserProfile=this._get_TicketedRequestGenericTicketedResponse(GetMyUserProfileRequest, UserProfile);
		this._modifyUserProfile=this._get_TicketedRequestGenericTicketedResponse(ModifyUserProfileRequest, EmptyResult);
		this._getMyReceivedRequests=this._get_TicketedRequestGenericTicketedResponse(GetMyReceivedRequests, AssociateRquestUserProfileSummarys);
		this._getMySentRequests=this._get_TicketedRequestGenericTicketedResponse(GetMySentRequests, AssociateRquestUserProfileSummarys);
		this._cancelSentRequest=this._get_TicketedRequestGenericTicketedResponse(CancelSentRequestRequest, EmptyResult);
		this._rejectRequest=this._get_TicketedRequestGenericTicketedResponse(RejectRequestRequest, EmptyResult);
		this._counterRequest=this._get_TicketedRequestGenericTicketedResponse(CounterRequestRequest, EmptyResult);
		this._acceptRequest=this._get_TicketedRequestGenericTicketedResponse(AcceptRequestRequest, EmptyResult);
		this._requestAssociate=this._get_TicketedRequestGenericTicketedResponse(RequestAssociateRequest, SuccessTicketedResponse);
		this.searchTagsMultipleScopeTypes=this._get_TicketedRequestResponse(SearchTagsMultipleScopeTypesRequest, SearchTagsMultipleScopeTypesResponse);
		this.fetchIndividualMessages=this._get_TicketedRequestResponse(FetchIndividualMessagesRequest, FetchIndividualMessagesResponse);
		
		
		this._getUrl = this._getUrl.bind(this);

		this._websocketWrapper = new WebsocketWrapper({getUrl:this._getUrl});
		this._websocketWrapper.addEventListener('message', this._handleMessage);
		this._websocketWrapper.addEventListener('closed', this._dispatchDisconnected);
		this._websocketWrapper.addEventListener('opened', this._dispatchConnected);
		this._websocketWrapper.addEventListener('reconnected', this._dispatchReconnected);
	}
	_getUrl(){
		let url = EChatUrls.userWebSocketServer+'?';
		const withToken = (token)=>{
			const hasToken = (!isNullOrUndefined(token))&&(token.length>0);
			if(hasToken){
				url+=`${Constants.Parameters.TOKEN}=${token}&`;
			}
			//url+=`deviceIdentifier=${DeviceIdentifierHelper.getDeviceIdentifier()}`;
			return url;
		};
		return Storage.getString('token').then(withToken).catch(()=>withToken());
	}
	_handleMessage({message}){
		//console.log(message);
		switch(message[MessageTypes.type]){
			case MessageTypes.authenticationDoNotHavePermission:
				this._dispatchDoNotHavePermission(DoNotHavePermissionMessage.fromJSON(message));
				return;
			case this.newToken:
				console.error('NewTokenMessage not implemented');
				//Storage.setString('token', NewTokenMessage.fromJSON(message).token);
				return;
			case  MessageTypes.tokenAuthenticationResult:
			console.log(message);
				const tokenAuthenticationResult = TokenAuthenticationResult.fromJSON(message);
			console.log(tokenAuthenticationResult);
				if(tokenAuthenticationResult.successful){
					this._dispatchTokenAuthenticated(tokenAuthenticationResult);
				}
				return;
			case  MessageTypes.usersAssociateUpdate:
				message = AssociateUpdate.fromJSON(message);
				message.type = 'associateUpdate';
				break;
			case MessageTypes.clientMessage:
				message = ClientMessage.fromJSON(message);
				message.type = 'message';
				break;
			case MessageTypes.multimediaMetadataUpdate:
				message = UserMultimediaMetadataUpdate.fromJSON(message);
				message.type = 'multimediaMetadataUpdate';
				break;
			case MessageTypes.multimediaDelete:
				message = MultimediaDelete.fromJSON(message);
				message.type = 'multimediaDelete';
				break;
			case MessageTypes.userIgnoreUnignored:
				message = UnignoredUser.fromJSON(message);
				message.type = 'unignoredUser';
				break;
			case MessageTypes.userIgnoreIgnored:
				message = IgnoredUser.fromJSON(message);
				message.type = 'ignoredUser';
				break;
			case MessageTypes.mentionsAddOrUpdate:
				message = AddOrUpdateMention.fromJSON(message);
				message.type = 'mention';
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
			case MessageTypes.chatModifyUserRooms:
				message = ModifyUserRooms.fromJSON(message);
				message.type = 'modifyUserRooms';
				break;
			case MessageTypes.multimediaStatusUpdate://TODO still needed?
				message = MultimediaStatusUpdate.fromJSON(message);
				message.type = 'multimediaStatusUpdate';
				break;
			case MessageTypes.chatAddRoomInvite:
				message = AddRoomInvite.fromJSON(message);
				message.type = 'addRoomInvite';
				break;
			case MessageTypes.chatRemoveRoomInvite:
				message = RemoveRoomInvite.fromJSON(message);
				message.type = 'removeRoomInvite';
				break;
			case MessageTypes.chatSetSeenMessage:
				message = SetSeenMessage.fromJSON(message);
				message.type = 'setSeenMessage';
				console.log('setSeenMessage arrived');
				break;
			case MessageTypes.mentionsSetSeen:
				message = SetSeenMention.fromJSON(message);
				message.type = 'setSeenMention';
				console.log('mentionsSetSeen arrived');
				break;
			case MessageTypes.userNotificationsUpdate:
				console.log('user notification update');
				message = UserNotificationUpdate.fromJSON(message);
				message.type = 'userNotificationUpdate';
				break;
			default:
				return;
		}
		console.log(message);
		this.dispatchEvent(message);
	}
	authenticateWithToken(token){
		return this._sendTicketed(AuthenticateWithTokenRequest.toJSON({token}));
	}
	logInGuest({username}){
		return this._logInGuest({username});
	}
	logIn({email, username, password}){
		return this._logIn({email, username, password});
	}
	logOut(){
		return this._logOut({});
	}
	register({email, username, password}){
		return this._register({email, username, password});
	}
	
	getMostActiveRooms(){
		return this._getMostActiveRooms({});
	}
	getPmConversation({otherUserId}){
		return this._getPmConversation({otherUserId});
	}
	getPublicUserProfileSummarys(userIds){
		return this._getPublicUserProfileSummarys({userIds});
	}
	getMyAssociatesProfileSummaries(){
		return this._getMyAssociatesProfileSummaries({});
	}
	getAnotherUsersAssociatesUserProfileSummarys({otherUserId}){
		return this._getAnotherUsersAssociatesUserProfileSummarys({otherUserId});
	}
	removeAssociate({myUserId, otherUserId}){
		return this._removeAssociate({myUserId, otherUserId});
	}
	downgradeAssociation({associationTypesToKeep, myUserId, otherUserId}){
		return this._downgradeAssociation({associationTypesToKeep, myUserId, otherUserId});
	}
	getUserProfile({profileUserId}){
		return this._getUserProfile({profileUserId});
	}
	getMyUserProfile(){
		return this._getMyUserProfile({});
	}
	modifyUserProfile(userProfileChanges){
		return this._modifyUserProfile({userProfileChanges});
	}
	getMyReceivedRequests(){
		return this._getMyReceivedRequests({});
	}
	getMySentRequests(){
		return this._getMySentRequests({});
	}
	cancelSentRequest({ otherUserId}){
		return this._cancelSentRequest({otherUserId});
	}
	rejectRequest({otherUserId}){
		return this._rejectRequest({otherUserId});
	}
	counterRequest({counterAssociateType, otherUserId}){
		return this._counterRequest({counterAssociateType, otherUserId});
	}
	acceptRequest({requestUniqueIdentifier, otherUserId}){
		return this._acceptRequest({requestUniqueIdentifier, otherUserId});
	}
	requestAssociate({otherUserId, associateType}){
		return this._requestAssociate({otherUserId, associateType});
	}
	inviteAssociate({email, phoneNumber, associateType}){
		return this._inviteAssociate({email, phoneNumber, associateType});
	}
	
	
	
	_get_TicketedRequestResponse(requestMessageClass, responseMessageClass){
		return (jObjectRequest)=>{
			return new Promise((resolve, reject)=>{
				const jObjectRequestRaw = requestMessageClass.toJSON(jObjectRequest);
				this._sendTicketed(jObjectRequestRaw)
				.then(jObjectResponseRaw=>{
					const response = responseMessageClass.fromJSON(jObjectResponseRaw);
					resolve(response);
				}).catch(reject);
			});
		};
	}
	_get_TicketedRequestGenericTicketedResponse(requestMessageClass, responseMessageClass){
		const stack = new Error().stack;
		return (jObjectRequest)=>{
			const jObjectRequestRaw = requestMessageClass.toJSON(jObjectRequest);
			return this._sendTicketed(jObjectRequestRaw)
			.then(jObjectResponseRaw=>{
				const genericTicketedResponse = GenericTicketedResponse.fromJSON(jObjectResponseRaw);
				if(genericTicketedResponse.errorMessage){
					throw new Error(genericTicketedResponse.errorMessage);
				}
				if(!genericTicketedResponse.successful){
					throw new Error('was not successful but had no error message');
				}
				return isNullOrUndefined(genericTicketedResponse.payload)?null:responseMessageClass.fromJSON(genericTicketedResponse.payload);
			});
		};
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
	_dispatchDoNotHavePermission(props){
		this.dispatchEvent({type:'doNotHavePermission', props});
	}
	_dispatchTokenAuthenticated(props){
		this.dispatchEvent({type:'tokenauthenticated', ...props});
	}
	_dispatchDisconnected(){
		this.dispatchEvent({type:'disconnected'});
	}
	_dispatchConnected(){
		this.dispatchEvent({type:'connected'});
	}
	_dispatchReconnected(){
		console.log('DISPATCHING RECONNECTED');
		this.dispatchEvent({type:'reconnected'});
	}
}