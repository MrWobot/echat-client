import isNullOrUndefined from '../../core/isNullOrUndefined';
import VisibleTo from '../../enums/VisibleTo';
import exposeBinding from '../../mvvm/exposeBinding';
import Constants from '../../constants/Generated';
import FlagToArray from '../../converters/FlagToArray';
import MultimediaError from '../../errors/MultimediaError';
let instance;
export default class UserProfilePictureOptionsViewModel{
	static get instance(){
		if(isNullOrUndefined(instance))
			throw new Error('Not Initialized');
		return instance;
	}
	static initialize(){
		if(!isNullOrUndefined(instance))
			throw new Error('Already Initialized');
		instance = new UserProfilePictureOptionsViewModel();
		return instance;
	}
	constructor(){
		this.show = this.show.bind(this);
		this.save = this.save.bind(this);
		this._visible = false;
		exposeBinding(this, 'setAsMain', ()=>this.setAsMain, (value)=>this.setAsMain = value);
		exposeBinding(this, 'description', ()=>this.description, (value)=>this.description=value);
		exposeBinding(this, 'visibleTo', ()=>this.visibleTo, (value)=>this.visibleTo=value);
		exposeBinding(this, 'visibleTos', ()=>this.visibleTos);
		exposeBinding(this, 'visible', ()=>this.visible, (value)=>this.visible = value);
		exposeBinding(this, 'saveDisabled', ()=>this.saveDisabled);
	}
	show({userMultimediaItem, updateMetadata}){
		this._userMultimediaItem = userMultimediaItem;
		this._updateMetadata= updateMetadata;
		const {description, setAsMain, visibleTo}= this._userMultimediaItem;
		this.description = description;
		this.setAsMain = setAsMain;
		this.visibleTo = FlagToArray.to(visibleTo);
		this.visible = true;
	}
	hide(){
		this.visible = false;
	}
	get saveDisabled(){
		if(isNullOrUndefined(this._userMultimediaItem))
			return true;
		return (this.description===this._userMultimediaItem.description)
		&&(this._visibleTo===this._userMultimediaItem.visibleTo)
		&&(this.setAsMain===this._userMultimediaItem.setAsMain);
	}
	get description(){
		return this._description;
	}
	set description(value){
		if(isNullOrUndefined(value))
		{
			if(this._description===value)
				return;
		}		
		else{
			if(value.length>Constants.Lengths.MAX_USER_MULTIMEDIA_DESCRIPTION_LENGTH){
				value = value.substr(0, Constants.Lengths.MAX_USER_MULTIMEDIA_DESCRIPTION_LENGTH);
			}
			if(this._description===value)
				return;
		}
		this._description = value;
		this.bindingsHandler.changed('description', value);
		this.bindingsHandler.changed('saveDisabled', this.saveDisabled);
	}
	get visible(){
		return this._visible;
	}
	set visible(value){
		if(this._visible===value)return;
		this._visible = value;
		this.bindingsHandler.changed('visible', value);
	}
	get visibleTos(){
		return VisibleTo.getTextValueObjects();
	}
	get visibleTo(){
		return FlagToArray.to(this._visibleTo);
	}
	set visibleTo(originalValue){
		const value = FlagToArray.from(originalValue);
		if(this._visibleTo===value)return;
		this._visibleTo = value;
		this.bindingsHandler.changed('visibleTo', originalValue);
		this.bindingsHandler.changed('saveDisabled', this.saveDisabled);
	}
	set setAsMain(value){
		if(this._setAsMain===value)return;
		this._setAsMain = value;
		this.bindingsHandler.changed('setAsMain', value);
		this.bindingsHandler.changed('saveDisabled', this.saveDisabled);
	}
	get setAsMain(){
		return this._setAsMain;
	}
	save(){
		const handleError = (err)=>{
			console.error(err);
		};
		this._updateMetadata({
			multimediaToken:this._userMultimediaItem.multimediaToken,
			visibleTo:this._visibleTo,
            description:this.description,
			setAsMain:this.setAsMain
		})
		.then(({failedReason})=>{
			if(failedReason){
				handleError(new MultimediaError(failedReason));
				return;
			}
			this.hide();
		}).catch(handleError);
	}
}