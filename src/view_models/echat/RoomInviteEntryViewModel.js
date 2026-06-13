import isNullOrUndefined from '../../core/isNullOrUndefined';
import exposeBinding from '../../mvvm/exposeBinding';
import UserProfileSummarysManager from '../../users/UserProfileSummarysManager';
import RoomSummarysManager from '../../rooms/RoomSummarysManager';
import Dialogs from '../../dialogs/Dialogs';
import JoinFailedReason from '../../enums/JoinFailedReason';
import DialogType from '../../enums/DialogType';
let instance;
export default class RoomInviteEntryViewModel{
	constructor({conversationId, userId, showing, api, showRoom, remove}){
		this._showing = showing;
		this._api = api;
		this._showRoom = showRoom;
		this._remove = remove;
		this._conversationId = conversationId;
		this._userId = userId;
		this.acceptInvite = this.acceptInvite.bind(this);
		this.rejectInvite = this.rejectInvite.bind(this);
		this.cancelInvite = this.cancelInvite.bind(this);
	
		this._roomSummary = RoomSummarysManager.instance.getRoomSummaryViewModel(conversationId);
		this._userProfileSummary = UserProfileSummarysManager.instance
			.getUserProfileSummaryViewModel(userId);
		
	}
	get conversationId(){
		return this._conversationId;
	}
	get userId(){
		return this._userId;
	}
	get showing(){
		return this._showing;
	}
	get roomSummary(){
		return this._roomSummary;
	}
	get userProfileSummary(){
		return this._userProfileSummary;
	}
	dispose(){
		this.bindingsHandler?.dispose();
	}
	acceptInvite(){
		this._api.acceptRoomInvite({conversationId:this._conversationId}).then(({failedReason})=>{
			if(!failedReason){
				try{
					this._remove(this, true);
					this._showRoom(this._conversationId);
					return;
				}
				catch(err){
					console.error(err);
				}
			}
			let message;
			switch(failedReason){
				case JoinFailedReason.Banned:
					message ='You are banned from this room';
					break;
				case JoinFailedReason.Closed:
					message ='This room is closed atm';
					break;
				case JoinFailedReason.NotInvited:
					message ='Invite expired or something went wrong';
					break;
				case JoinFailedReason.ServerError:
				default:
					message ='Something went wrong. Please contact support if the issue persists';
					break;
			}
			Dialogs.show({
				title:':(',
				options:[{text:'OK'}], 
				message,
				type:DialogType.Error
			});
		}).catch(console.error);
	}
	rejectInvite(){
		this._api.rejectRoomInvite({conversationId:this._conversationId}).then((res)=>{
			this._remove(this);
		}).catch(console.error);
	}
	cancelInvite(){
		this._api.cancelRoomInvite({conversationId:this._conversationId, userId:this._userId})
		.then((res)=>{
			this._remove(this);
		}).catch(console.error);
	}
}