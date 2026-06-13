import eventEnable from '../../core/eventEnable';
import exposeBinding from '../../mvvm/exposeBinding';
import exposeMethod from '../../mvvm/exposeMethod';
import AdministratorPrivilages from '../../enums/AdministratorPrivilages';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import getAbsolute from '../../ui_core/getAbsolute';
import CurrentUserId from '../../authentication/CurrentUserId';
import ClipboardHelper from '../../core/ClipboardHelper';
import RichTextParser from '../../ui_core/RichTextParser';
import ReportMenuViewModel from './ReportMenuViewModel';
import FlagScopeType from '../../enums/FlagScopeType';
let instance = null, params = null;
export default class MessageMenuViewModel{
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
			instance = new MessageMenuViewModel(params);
			this.bindingsHandler.changed('instance', instance);
		}
		return instance;
	}
	constructor(){
		eventEnable(this);
		this.hoveringMessageChanged = this.hoveringMessageChanged.bind(this);
		this.react = this.react.bind(this);
		this.edit = this.edit.bind(this);
		this.expand = this.expand.bind(this);
		this.reply = this.reply.bind(this);
		this.report = this.report.bind(this);
		this.delete = this.delete.bind(this);
		this.copy = this.copy.bind(this);
		this.dispose = this.dispose.bind(this);
		this.hide = this.hide.bind(this);
		exposeBinding(this, 'smallVisible', ()=>this.smallVisible, (value)=>this.smallVisible = value);
		exposeBinding(this, 'bigVisible', ()=>this.bigVisible, (value)=>this.bigVisible = value);
		exposeBinding(this, 'hovering', ()=>this.hovering, (value)=>this.hovering = value);
	}
	get smallVisible(){
		return this._smallVisible;
	}
	set smallVisible(value){
		if(this._smallVisible===value)return;
		this._smallVisible = value;
		this.bindingsHandler.changed('smallVisible', value);
	}
	get bigVisible(){
		return this._bigVisible;
	}
	set bigVisible(value){
		if(this._bigVisible===value)return;
		this._bigVisible = value;
		this.bindingsHandler.changed('bigVisible', value);
	}
	get hovering(){
		return this._hovering;
	}
	set hovering(value){
		if(this._hovering===value)return;
		this._hovering = value;
		this.bindingsHandler.changed('hovering', value);
		if(!this._latestIsHoveringMessageIn){
			this.smallVisible = false;
		}
	}
	hoveringMessageChanged({isHovering, view, model, handler}){
		if(this.hovering)return;
		setTimeout(()=>{
			this._latestIsHoveringMessageIn = isHovering;
			if(this.hovering){
				return;
			}
			if(!isHovering){
				this.smallVisible = false;
				return;
			}
			this._handler = handler;
			this._model = model;
			this._view = view;
			const rect = getAbsolute(view.element);
			const myUserId = CurrentUserId.get();
			const isMe = model.userId===myUserId;
			let administratorMe = handler.getAdministrator&&handler.getAdministrator(myUserId);
			let canDelete = isMe;
			if(administratorMe){
				canDelete ||= (administratorMe.privilages&AdministratorPrivilages.DeleteMessages)>0;
			}
			this.smallVisible = {
				position:[rect.right, rect.top], 
				isMe,
				view,
				canDelete
			};
		});
	}
	hide(){
		this.smallVisible = false;
		this.bigVisible = false;
	}
	edit(){
		this.hide();
		this._handler.editMessage({model:this._model, view:this._view});
	}
	reply(){
		this.hide();
		this._handler.replyToMessage({model:this._model, view:this._view});
	}
	react(){
		this.hide();
		this._handler.reactToMessage({model:this._model, view:this._view});
	}
	delete(){
		this.hide();
		this._handler.deleteMessage({model:this._model});
	}
	expand(){
		this.bigVisible = this.smallVisible;
		this.smallVisible = false;
	}
	copy(){
		this.hide();
		const model = this._model;
		const str = RichTextParser.toSingleStringExpression(model);
		ClipboardHelper.copyString(str);
		//document.execCommand("copy");
	}
	report(){
		this.hide();
		ReportMenuViewModel.instance.show({
			scopeType:FlagScopeType.Message, 
			scopeId:this._model.conversation?.conversationId, 
			scopeId2:this._model.userId
		});
	}
	dispose(){
		
	}
}
exposeBinding(MessageMenuViewModel, 'instance', ()=>instance);