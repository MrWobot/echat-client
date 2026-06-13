import isNullOrUndefined from '../../core/isNullOrUndefined';
import exposeBinding from '../../mvvm/exposeBinding';
import RoomsMenuCategoryViewModel from './RoomsMenuCategoryViewModel';
import RoomSettingsViewModel from './RoomSettingsViewModel';
import RoomVisibility from '../../enums/RoomVisibility';
export default class RoomsMenuCreateViewModel extends RoomsMenuCategoryViewModel{
	constructor(params){
		super({...params, title:'Create'});
		const {api, showRoom} = params;
		this._api = api;
		this._showRoom = showRoom;
		this.createRoom= this.createRoom.bind(this);
		exposeBinding(this, 'notFilledIn', ()=>this.notFilledIn);
		exposeBinding(this, 'name', ()=>this.name, (value)=>this.name = value);
		exposeBinding(this, 'visibility', ()=>this.visibility, (value)=>this.visibility = value);
		exposeBinding(this, 'visibilities', ()=>this.visibilities);

	}
	get notFilledIn(){
		return !this.isFilledIn;
	}
	get isFilledIn(){
		return !isNullOrUndefined(this.name)&&(this.name.length>0)&&this.visibility;
	}
	get name(){
		return this._name;
	}
	set name(value){
		if(this._name===value)return;
		this._name = value;
		this.bindingsHandler.changed('name', value);
		this.bindingsHandler.changed('notFilledIn', this.notFilledIn);
	}
	get visibility(){
		return this._visibility;
	}
	set visibility(value){
		if(this._visibility===value)return;
		this._visibility = value;
		this.bindingsHandler.changed('visibility', value);
		this.bindingsHandler.changed('notFilledIn', this.notFilledIn);
	}
	get visibilities(){
		return RoomVisibility.getTextValueObjects();
	}
	createRoom(){
		this._api.createRoom(this).then(({info})=>{
			const {conversationId}=info;
			const room = this._showRoom(conversationId);
			room.whenEntered(true).then(r=>r.showSettings());
			this._hide();
		}).catch(console.error);
	}
}