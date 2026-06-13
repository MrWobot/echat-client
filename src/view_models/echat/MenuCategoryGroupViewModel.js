import exposeBinding from '../../mvvm/exposeBinding';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import MenuCategoryViewModel from './MenuCategoryViewModel';
export default class MenuCategoryGroupViewModel{
	constructor({categories, getParent, clickedCategory, groups,
		getParentCategory}){
		this._getParent = getParent;
		this._entries = categories.map(child=>{
			const {text}=  child;
			if(child.categories){
				let category; 
				const group = new MenuCategoryGroupViewModel({categories:child.categories, getParent:()=>this, clickedCategory, 
					groups, getParentCategory:()=>category});
				category =  new MenuCategoryViewModel({
					childGroup:group,
					text,
					clickedCategory,
					getParentCategory
				});
				return category;
			}
			else{
				const {value}=child;
				if(isNullOrUndefined(value))throw new Error('value');
				return new MenuCategoryViewModel({
					value,
					text,
					clickedCategory,
					getParentCategory
				});
			}
		});
	}
	get parent(){
		return this._getParent();
	}
	get entries(){
		return this._entries;
	}
}