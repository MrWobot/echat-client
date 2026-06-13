import UserSnapshot from '../users/UserSnapshot';
import EntriesSearch from './EntriesSearch';
import './UsernameSearch.scss';
export default class UsernameSearch extends EntriesSearch{
	constructor({model, propertyNameVisible}){
		super({
			model, 
			propertyNameVisible, 
			title:'users matching...',
			createEntry:(model)=>new UserSnapshot({model, bindSelected:true})
		});
	}
} 