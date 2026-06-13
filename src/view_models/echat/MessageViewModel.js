import exposeBinding from '../../mvvm/exposeBinding';
import exposeMethod from '../../mvvm/exposeMethod';
import eventEnable from '../../core/eventEnable';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import MessageChangeType from '../../enums/MessageChangeType';
import ReactionsViewModel from './ReactionsViewModel';
import UserProfileSummarysManager from '../../users/UserProfileSummarysManager';
import UserMultimediaItemViewModelsManager from '../../multimedia/UserMultimediaItemViewModelsManager';
export default class MessageViewModel{
	constructor({message, reactions, hoveringChanged, toggleReaction, onClick, conversation}){	
		eventEnable(this);
		const {id, content, sentAt, userId, version, mentionUserIds, replyTo, replyMessage, 
			userMultimediaItems, tags}=message;
		this._id = id;
		this._content = content;
		this._sentAt = sentAt;
		this._userId = userId;
		this._version = version;
		this._mentionUserIds = mentionUserIds;
		this._replyTo = replyTo;
		this.conversation = conversation;
		this.showUserInfo = conversation?.showUserInfo;
		this._userMultimediaItems = userMultimediaItems
			?.map(u=>UserMultimediaItemViewModelsManager.instance.create(u));
		this._tags = tags;
		this.onClick = onClick;
		if(replyMessage){
			this.replyMessage = replyMessage;
		}
		this._toggle = (codeMultimediaToken)=>toggleReaction({...codeMultimediaToken, messageId:id});
		this.updateContent = this.updateContent.bind(this);
		if(hoveringChanged)
			this.hoveringChanged = ({isHovering, view})=>{
				//this._isHovering = isHovering;
				hoveringChanged({view, model:this, isHovering});
			};
		this.goTo = this.goTo.bind(this);
		this.dispose = this.dispose.bind(this);
		if(reactions){
			this._reactions = new ReactionsViewModel({reactions, disposed:()=>{
					this._reactions = null;
					this.dispatchEvent({
						type:'changed', 
						changeType:MessageChangeType.Reactions, 
						reactions:this._reactions
					});
				},
				toggle:this._toggle
			});
		}
	}
	get id(){
		return this._id;
	}
	get replyTo(){
		return this._replyTo;
	}
	get userMultimediaItems(){
		return this._userMultimediaItems;
	}
	set userMultimediaItems(value){
		throw new Error('SHOULD NEVER CALL THIS');
	}
	updateUserMultimediaItems(value){
		const hasOldItems = !isNullOrUndefined(this._userMultimediaItems);
		const hasNewItems = !isNullOrUndefined(value);
		if(hasOldItems){
			if(hasNewItems){
				const mapNewMultimediaTokenToNew = new Map();
				value?.forEach(n=>mapNewMultimediaTokenToNew.set(n.multimediaToken, n));
				const toDispose= [];
				const toKeeps = [];
				this._userMultimediaItems.forEach(old=>{
					const matchingNew = mapNewMultimediaTokenToNew.get(old.multimediaToken);
					if(matchingNew){
						old.metadataUpdate(matchingNew);
						toKeeps.push(old);
						mapNewMultimediaTokenToNew.delete(old.multimediaToken);
					}
					else{
						toDispose.push(old);
					}
				});
				const nothingChanged = toDispose.length<=0&&(value.length===this._userMultimediaItems.length);
				if(nothingChanged){
					return;
				}
				toDispose.forEach(d=>d.dispose());
				this._userMultimediaItems = toKeeps
					.concat(Array.from(mapNewMultimediaTokenToNew.values()).map(n=>UserMultimediaItemViewModelsManager.instance.create(n)));
				
			}
			else{
				this._userMultimediaItems.forEach(d=>d.dispose());
				this._userMultimediaItems = null;
			}
		}
		else{
			if(hasNewItems){
				this._userMultimediaItems = value.map(n=>UserMultimediaItemViewModelsManager.instance.create(n));
			}
			else
			{
				return;
			}
		}
		this.dispatchEvent({type:'changed', changeType:MessageChangeType.UserMultimediaItems});
	}
	get userProfileSummary(){
		return UserProfileSummarysManager.instance.getUserProfileSummaryViewModel(this._userId);
	}
	get version(){
		return this._version;
	}
	get content(){
		return this._content;
	}
	get sentAt(){
		return this._sentAt;
	}
	get userId(){
		return this._userId;
	}
	get mentionUserIds(){
		return this._mentionUserIds;
	}
	get tags(){
		return this._tags;
	}
	goTo(){
		this.dispatchEvent({type:'goTo'});
	}
	get hasReactions(){
		return this._reactions?true:false;
	}
	get reactions(){
		if(!this._reactions){
			const d = ()=>
				this.dispatchEvent({
					type:'changed', 
					changeType:MessageChangeType.Reactions, 
					reactions:this._reactions
				});
			this._reactions = new ReactionsViewModel({disposed:()=>{
					this._reactions = null;
					d();
				},
				toggle:this._toggle
			});
			d();
		}
		return this._reactions;
	}
	dispose(){
		this._reactions?.dispose();
		this.dispatchEvent({type:'dispose', sender:this});
	}
	updateContent({content, version, mentionUserIds, tags}){
		this._content = content;
		this._version = version;
		this._mentionUserIds = mentionUserIds;
		this._tags = tags;
		this.dispatchEvent({type:'changed', changeType:MessageChangeType.Content});
	}
}