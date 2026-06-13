import eventEnable from '../../core/eventEnable';
import exposeBinding from '../../mvvm/exposeBinding';
export default class SearchUserSummaryViewModel
{
	constructor({userProfileSummary, clicked}){
		eventEnable(this);
		this._u = userProfileSummary;
		this._clicked = clicked;
		this.whenLoaded =this._u.whenLoaded;
		this.clicked = this.clicked.bind(this);
		this.dispose = this.dispose.bind(this);
		this._disposes = [
			this._u.addEventListener('loaded', ()=>this.dispatchEvent({type:'loaded'}))
		];
		exposeBinding(this, 'selected', ()=>this.selected, (value)=>this.selected = value);
	}
	get hash(){
		return String(this.userId);
	}
	get userId(){
		return this._u.userId;
	}
	get isMe(){
		return this._u.isMe;
	}
	get username(){
		return this._u.username;
	}
	get mainPicture(){
		return this._u.mainPicture;
	}
	get loaded(){
		return this._u.loaded;
	}
	clicked({position}){
		this._clicked({model:this});
	}
	get selected(){
		return this._selected;
	}
	set selected(value){
		if(this._selected===value)return;
		this._selected = value;
		this.bindingsHandler.changed('selected', value);
	}
	dispose(){
		this._disposes.forEach(d=>d());
		this.bindingsHandler.dispose();
	}
}