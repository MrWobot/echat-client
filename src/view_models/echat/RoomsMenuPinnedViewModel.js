import exposeBinding from '../../mvvm/exposeBinding';
import RoomsMenuCategoryWithEntriesViewModel from './RoomsMenuCategoryWithEntriesViewModel';
import UserRoomsOperation from '../../enums/UserRoomsOperation';
export default class RoomsMenuPinnedViewModel extends RoomsMenuCategoryWithEntriesViewModel{
	constructor(params){
		super({...params, title:'Pinned', operation:UserRoomsOperation.Pinned});
		this.load = this.load.bind(this);
	}
	load(){
		super.load({forceReload:false});
	}
}