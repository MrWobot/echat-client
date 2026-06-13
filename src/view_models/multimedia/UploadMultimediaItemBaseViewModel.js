import exposeBinding from '../../mvvm/exposeBinding';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import eventEnable from '../../core/eventEnable';
import VisibleTo from '../../enums/VisibleTo';
import Handles from '../../core/Handles';
import XRating from '../../enums/XRating';
import FlagToArray from '../../converters/FlagToArray';
import UploadMultimediaFields from '../../enums/UploadMultimediaFields';
export default class UploadMultimediaItemBaseViewModel{
	constructor(){
		eventEnable(this);
		this._visible = false;
		this._setFields = this._setFields.bind(this);
		this.dispose = this.dispose.bind(this);
		this.clear= this.clear.bind(this);
		this._visibleTo = VisibleTo.Public;
		this._busyHandles = new Handles({
			onChange:(value)=>this.bindingsHandler.changed('busy', value)
		});
		exposeBinding(this, 'visible', ()=>this.visible, (value)=>this.visible = value);
		exposeBinding(this, 'visibleTos', ()=>this.visibleTos);
		exposeBinding(this, 'visibleTo', ()=>this.visibleTo, (value)=>this.visibleTo = value);
		exposeBinding(this, 'xRatings', ()=>this.xRatings);
		exposeBinding(this, 'xRating', ()=>this.xRating, (value)=>this.xRating = value);
		exposeBinding(this, 'description', ()=>this.description, (value)=>this.description = value);
		exposeBinding(this, 'fields', ()=>this.fields);
		exposeBinding(this, 'uploadDisabled', ()=>this.uploadDisabled);
		exposeBinding(this, 'busy', ()=>this.busy);
		this._xRating = XRating.ChildFriendly;
	}
	get fields(){
		return this._fields;
	}
	_setFields(value){
		if(this._fields===value)return;
		this._fields = value;
		this.bindingsHandler.changed('fields', value);
		this.bindingsHandler.changed('uploadDisabled', this.uploadDisabled);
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
		if(this._visibleTo === value) return;
		this._visibleTo = value;
		this.bindingsHandler.changed('visibleTo', originalValue);
		this.dispatchEvent({type:'changed'});
	}
	get description(){
		return this._description;
	}
	set description(value){
		if(this._description === value) return;
		this._description = value;
		this.bindingsHandler.changed('description', value);
		this.dispatchEvent({type:'changed'});
	}
	get xRatings(){
		return XRating.getTextValueObjects();
	}
	get xRating(){
		return this._xRating;
	}
	set xRating(value){
		if(this._xRating===value)return;
		this._xRating = value;
		this.bindingsHandler.changed('xRating', value);
		this.dispatchEvent({type:'changed'});
	}
	get uploadDisabled(){
		const fields = this.fields;
		if(isNullOrUndefined(fields))return false;
		const hasField = (field)=>(fields&field)===field;
		return (hasField(UploadMultimediaFields.XRating)&&isNullOrUndefined(this.xRating))
			||(hasField(UploadMultimediaFields.VisibleTo)&&
			(isNullOrUndefined(this._visibleTo)||this._visibleTo<=0));
	}
	get busy(){
		return this._busyHandles.taken;
	}
	clear(){
		this.description = null;
	}
	dispose(){
		this.bindingsHandler?.dispose();
	}
}