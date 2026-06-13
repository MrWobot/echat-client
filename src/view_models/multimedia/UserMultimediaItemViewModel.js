import exposeBinding from '../../mvvm/exposeBinding';
import eventEnable from '../../core/eventEnable';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import MultimediaToken from '../../multimedia/MultimediaToken';
import MultimediaItemStatus from '../../multimedia/MultimediaItemStatus';
export default class UserMultimediaItemViewModel{
	constructor({multimediaToken, uploadedAt, 
		xRating, visibleTo, description, status, setAsMain}){
		eventEnable(this);
		this._hash = multimediaToken;
		this._multimediaToken=multimediaToken;
		this._uploadedAt=uploadedAt;
		this._xRating=xRating;
		this._visibleTo=visibleTo;
		this._setAsMain = setAsMain;
		this._description=isNullOrUndefined(description)?'':description;
		this._status=status;
		this._setXRating = this._setXRating.bind(this);
		this._setDescription = this._setDescription.bind(this);
		this._setVisibleTo = this._setVisibleTo.bind(this);
		this.dispose = this.dispose.bind(this);
		this.metadataUpdate = this.metadataUpdate.bind(this);
		exposeBinding(this, 'status', ()=>this.status);
	}
	get multimediaTokenObject(){
		if(!this._multimediaTokenObject)
			this._multimediaTokenObject = MultimediaToken.fromString(this._multimediaToken);
		return this._multimediaTokenObject;
	}
	get hash(){
		return this._hash;
	}
	get multimediaToken(){
		return this._multimediaToken;
	}
	get multimediaTokenObject(){
		if(isNullOrUndefined(this._multimediaTokenObject))
			this._multimediaTokenObject = MultimediaToken.fromString(this.multimediaToken);
		return this._multimediaTokenObject;
	}
	get setAsMain(){
		return this._setAsMain;
	}
	get uploadedAt(){
		return this._uploadedAt;
	}
	get xRating(){
		return this._xRating;
	}
	_setXRating(value){
		if(this._xRating===value)return;
		this._xRating = value;
		this.bindingsHandler.changed('xRating', value);
	}
	get status(){
		return this._status;
	}
	set status(value){
		if(this._status===value)return;
		this._status = value;
		this.dispatchEvent({type:'statusChanged', status:value});
	}
	get visibleTo(){
		return this._visibleTo;
	}
	_setVisibleTo(value){
		if(this._visibleTo===value)return;
		this._visibleTo = value;
		this.bindingsHandler.changed('visibleTo', value);
	}
	get description(){
		return this._description;
	}
	_setDescription(value){
		if(this._description===value)return;
		this._description = value;
		this.bindingsHandler.changed('description', value);
	}
	getUrl(multimediaSubType){
		return this.multimediaTokenObject.getUrl(multimediaSubType);
	}
	get url(){
		throw new Error('Use getUrl');
	}
	metadataUpdate(userMultimediaItem){
		const {xRating, visibleTo, description, status} = userMultimediaItem;
		this._setXRating(xRating);
		this._setVisibleTo(visibleTo);
		this._setDescription(description);
		this.status =status;
	}
	dispose(){
		this.dispatchEvent({type:'dispose', userMultimediaItemViewModel:this});
	}
}