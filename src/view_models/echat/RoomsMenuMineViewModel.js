import exposeBinding from '../../mvvm/exposeBinding';
import RoomsMenuCategoryWithEntriesViewModel from './RoomsMenuCategoryWithEntriesViewModel';
import UserRoomsOperation from '../../enums/UserRoomsOperation';
export default class RoomsMenuMineViewModel extends RoomsMenuCategoryWithEntriesViewModel{
	constructor(params){
		super({...params, title:'Mine', operation:UserRoomsOperation.Mine});
	}
}