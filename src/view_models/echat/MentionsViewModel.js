import exposeBinding from '../../mvvm/exposeBinding';
import exposeMethod from '../../mvvm/exposeMethod';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import Handles from '../../core/Handles';
import eventEnable from '../../core/eventEnable';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import MentionViewModel from './MentionViewModel';
import buildMessageGroupHandling from './buildMessageGroupHandling';
import buildMessageLoading from './buildMessageLoading';
import IgnoresManager from '../../ignores/IgnoresManager';
import Constants from '../../constants/ClientOnly';
import MentionsMessageGroupViewModel from './MentionsMessageGroupViewModel';
import MentionMessageViewModel from './MentionMessageViewModel';
import EChatUserAPI from '../../api/EChatUserAPI';
import NotificationType from '../../enums/NotificationType';
import UserNotificationsManager from '../../notifications/UserNotificationsManager';
let instance = null, params = null;
export default class MentionsViewModel{
	static initialize(paramsIn){
		if(!isNullOrUndefined(params)){
			throw new Error('Already initialized');
		}
		params = paramsIn;
	}
	static get instance(){
		if(isNullOrUndefined(params)){
			throw new Error('Not initialized');
		}
		if(isNullOrUndefined(instance)){
			instance = new MentionsViewModel(params);
			this.bindingsHandler.changed('instance', instance);
		}
		return instance;
	}
	static dispose(){
		if(isNullOrUndefined(instance))return;
		instance.dispose();
		instance = null;
		params = null;
	}
	constructor({api, goToMessage}){
		this._api = api;
		this._goToMessage = goToMessage;
		eventEnable(this);
		const disposes = (this._disposes = []);
		this.clear = this.clear.bind(this);
		this._handleClickMention = this._handleClickMention.bind(this);
		this._canBeGrouped = this._canBeGrouped.bind(this);
		this._setLoadedSuccessfully = this._setLoadedSuccessfully.bind(this);
		this._getMentions = this._getMentions.bind(this);
		this.dispose = this.dispose.bind(this);
		this._updateHasNotifications = this._updateHasNotifications.bind(this);
		this._handleSetSeenMention = this._handleSetSeenMention.bind(this);
		this._setHasNotifications = this._setHasNotifications.bind(this);
		this._userNotifications = UserNotificationsManager.instance.getHandle({
			notificationType:NotificationType.Mentions
		});
		disposes.push(this._userNotifications.addEventListener('changed', ()=>{
			this._updateHasNotifications();
		}));
		buildMessageGroupHandling({
			self:this, 
			createMessageGroupViewModel:(params)=>new MentionsMessageGroupViewModel(params), 
			createMessageViewModel:(params)=>{
				params.onClick = this._handleClickMention;
				return new MentionMessageViewModel(params);
			},
			maxNMessages:Constants.MAX_N_LOADED_MENTIONS
		});
		buildMessageLoading({
			self:this, 
			nEntriesPerLoad:Constants.N_MENTIONS_PER_LOAD,
			apiLoadMessages:this._getMentions
		});
		exposeBinding(this, 'visible', ()=>this.visible, 
			(value)=>this.visible = value);
		disposes.push(IgnoresManager.instance
			.addEventListener('ignoredChanged', this._handleIgnoredChanged)
		);
		disposes.push(api.addEventListener('mention', ({mention, isUpdate})=>{
			mention = {...mention, id:mention.messageId};
			if(isUpdate){
				console.log('THIS IS ');
				console.log(this);
				mention.content = mention.contentSnapshot;
				if(this._modifiedMessage(mention)){
					const existingMessage = this._mapMessageIdToMessage.get(mention.messageId);
					existingMessage.seen = false;
					this._updateHasNotifications();
				}
				else{					
					if(!mention.seen){
						this._receivedIncomingMentionsWhileNotLoaded = true;
						this._setHasNotifications(true);
					}
				}
				return;
			}
			this._handleIncomingMessage(mention);
			if(!this.loadedToEnd){
				this._receivedIncomingMentionsWhileNotLoaded = true;
				this._setHasNotifications(true);
			}
			else{
				if(!mention.seen){
					this._setHasNotifications(true);
				}
			}
		}));
		this._loadingHandles = new Handles({onChange:()=>this.bindingsHandler.changed('loading', this.loading)});
		exposeBinding(this, 'loading', ()=>this.loading);
		exposeBinding(this, 'loadedSuccessfully', ()=>this.loadedSuccessfully);
		exposeBinding(this, 'hasNotifications', ()=>this.hasNotifications);
		this._loadedSuccessfully = false;
		this._updateHasNotifications();
		EChatUserAPI.instance.addEventListener('setSeenMention', this._handleSetSeenMention);
	}
	get visible(){
		return this._visible;
	}
	set visible(value){
		if(this._visible === value)return;
		this._visible = value;
		this.bindingsHandler.changed('visible', value);
		if(value){
			this.loadLatest({scrollToEnd:true}).then(didLoad=>{
				if(didLoad){
					this._receivedIncomingMentionsWhileNotLoaded = false
					this._updateHasNotifications();
				}
			});
		}
	}
	get hasNotifications(){
		return this._hasNotifications;
	}
	_setHasNotifications(value){
		if(this._hasNotifications===value)return;
		this._hasNotifications = value;
		this.bindingsHandler.changed('hasNotifications', value);
	}
	_setLoadedSuccessfully(value){
		if(this._loadedSuccessfully === value)return;
		this._loadedSuccessfully = value;
		this.bindingsHandler.changed('loadedSuccessfully', value);
	}
	clear(){
		
	}
	_canBeGrouped(group, message){
		if(group.userId!==message.userId)
			return false;
		if(message.conversationId!==group.conversationId)
			return false;
		if(message.sentAt<group.sentAtOldest){
			return group.sentAtOldest - message.sentAt <= Constants.MAX_DELAY_INCLUDE_IN_GROUP;
		}
		if(message.sentAt < group.sentAtLatest){
			return true;
		}
		return message.sentAt - group.sentAtLatest <= Constants.MAX_DELAY_INCLUDE_IN_GROUP;
	}
	_handleClickMention(model){
		this.visible = false;
		const {conversationId, messageId} = model;
		this._goToMessage({conversationId, messageId});
		if(!model.seen){
			this._api.setSeenMention({messageId});
		}
	}
	_getMentions(params){
		const loadingHandle = this._loadingHandles.take();
		try{
		return this._api.getMentions(params).then(res=>{
			loadingHandle.dispose();
			this._setLoadedSuccessfully(true);
			return res;
		}).catch(err=>{
			loadingHandle.dispose();
			this._setLoadedSuccessfully(false);
			return err;
		});
		}
		catch(err){
			loadingHandle.dispose();
			this._setLoadedSuccessfully(false);
			throw err;
		}
	}
	dispose(){
		this._disposes.forEach(d=>d());
		this.bindingsHandler?.dispose();
	}
	_handleSetSeenMention({messageId}){
		this._triggeredBySetSeenIncoming = true;
		try{
			const mentionMessage = this._mapMessageIdToMessage.get(messageId);
			if(isNullOrUndefined(mentionMessage))return;
			mentionMessage.seen = true;
			this._updateHasNotifications();
		}
		finally{
			this._triggeredBySetSeenIncoming = false;
		}
	}
	_updateHasNotifications(){
		if(!this.loadedToEnd){
			this._setHasNotifications(this._userNotifications.has);
			return;
		}
		const hasUnseenMentions = this._messageGroups?.find(m=>!m.seen);
		if(this._userNotifications.has&&(!hasUnseenMentions)&&!this._triggeredBySetSeenIncoming){
			const {latestMessage} = this._messageGroups[
				this._messageGroups.length-1];
			this._userNotifications.clearAt(latestMessage.sentAt);
		}
		this._setHasNotifications(hasUnseenMentions);
	}
}
exposeBinding(MentionsViewModel, 'instance', ()=>instance);