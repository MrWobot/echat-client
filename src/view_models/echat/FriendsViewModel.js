import exposeBinding from '../../mvvm/exposeBinding';
import EChatUserAPI from '../../api/EChatUserAPI';
import throwSomethingWentWrong from '../../core/throwSomethingWentWrong';
import FriendsSubgroupViewModel from './FriendsSubgroupViewModel';
import MenuItem from '../../enums/MenuItem';
export default class FriendsViewModel{
	constructor(){
		this._getMyAssociates = this._getMyAssociates.bind(this);
		this._onlineUserIds = new Set();
		this._online = new FriendsSubgroupViewModel();
		this._all = new FriendsSubgroupViewModel();
		this._offline = new FriendsSubgroupViewModel();
		this._getMyAssociates();
		this._activeMenuItem = MenuItem.Online;
		exposeBinding(this, 'activeMenuItem', ()=>this.activeMenuItem, (value)=>this.activeMenuItem = value);
		/*
		EChatUserAPI.instance.getMyAssociatesProfileSummaries().then(res=>{
		}).catch(console.error);*/
	}
	get activeMenuItem(){
		return this._activeMenuItem;
	}
	set activeMenuItem(value){
		if(this._activeMenuItem===value)return;
		this._activeMenuItem = value;
		this.bindingsHandler.changed('activeMenuItem', value);
	}
	_getMyAssociates(){
		
	}
}