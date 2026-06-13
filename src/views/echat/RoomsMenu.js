import E from '../../ui_core/E';
import i from '../../ui_core/i';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import ClickedOffManager from '../../ui_core/ClickedOffManager';
import tabButton from './tabButton';
import GenericPopupMenu from '../../components/GenericPopupMenu';
import RoomsMenuCategoryWithEntries from './RoomsMenuCategoryWithEntries';
import RoomsMenuCreate from './RoomsMenuCreate';
import RoomsMenuSearch from './RoomsMenuSearch';
import RoomsMenuShowing from '../../enums/RoomsMenuShowing';
import WidthCssUpdater from '../../ui_core/WidthCssUpdater';
import Scroller from '../../components/Scroller';
import './RoomsMenu.scss';
export default class RoomsMenu extends GenericPopupMenu{
	constructor({model}){
		
		super({
		  model,
		  className: 'rooms-menu',
		  title: 'Rooms',
		  hideOnClickedOff:true,
		  propertyNameVisible:'visible',
		  hasBlocker:true
		});
		
		this._model = model;
		const disposes = this._disposes;
		
		this.dispose = this.dispose.bind(this);
		this._showingChanged = this._showingChanged.bind(this);
		
		const categoriesElement = E.div('categories');
		const categoryButtons = E.div('category-buttons');
		this._innerElement.appendChild(categoryButtons);
		this._innerElement.appendChild(categoriesElement);
		this._mapShowingToButton = new Map();
		this._mapShowingToCategory = new Map();
		[
			{showing:RoomsMenuShowing.Popular, img:i('Popular'), imgHover:i('PopularHover'), categoryModel:model.popular},
			{showing:RoomsMenuShowing.Pinned, img:i('Pinned'), imgHover:i('PinnedHover'), categoryModel:model.pinned},
			{showing:RoomsMenuShowing.Mine, img:i('Mine'), imgHover:i('MineHover'), categoryModel:model.mine},
			{showing:RoomsMenuShowing.Joined, img:i('Joined'), imgHover:i('JoinedHover'), categoryModel:model.joined},
			{showing:RoomsMenuShowing.Recent, img:i('Recent'), imgHover:i('RecentHover'), categoryModel:model.recent},
			{showing:RoomsMenuShowing.Search, img:i('Search'), imgHover:i('SearchHover'), categoryModel:model.search},
			{showing:RoomsMenuShowing.Create, img:i('AddNew'), imgHover:i('AddNewHover'), categoryModel:model.create}
		]
		.forEach(({showing, img, imgHover, categoryModel})=>{
			const categoryButton = tabButton(
				img, imgHover, ['category-button'], ()=>model.showing = showing, disposes, categoryModel.title, false);
			this._mapShowingToButton.set(showing, categoryButton);
			categoryButton.classList.add(showing+'-category-button');
			categoryButtons.appendChild(categoryButton);
			let category;
			switch(showing){
				case RoomsMenuShowing.Create:
					category= new RoomsMenuCreate({model:categoryModel});
				break;
				case RoomsMenuShowing.Search:
					category= new RoomsMenuSearch({model:categoryModel});
				break;
				default:
					category= new RoomsMenuCategoryWithEntries({model:categoryModel});
				break;
			}
			this._mapShowingToCategory.set(showing, category);
			categoriesElement.appendChild(category.element);
		});
		PropertyBindingFactory.standard(this, model, 'showing', this._showingChanged);
		this._widthCssUpdater = new WidthCssUpdater({element:this._menuElement, disposes, minWidths:[400]});
		setTimeout(this._widthCssUpdater.update, 0);
	}
	get element(){
		return this._element;
	}
	_showingChanged(value){
		if(this._currentlyShowing){
			this._mapShowingToButton.get(this._currentlyShowing)?.classList.remove('active');
			this._mapShowingToCategory.get(this._currentlyShowing)?.element.classList.remove('active');
		}
		if(value){
			this._currentlyShowing = value;
			_addElseRemoveClass(value===RoomsMenuShowing.Create, 'no-hiding-overflow', this._menuElement);
			this._mapShowingToButton.get(value)?.classList.add('active');
			this._mapShowingToCategory.get(this._currentlyShowing)?.element.classList.add('active');
		}
		else{
			this._currentlyShowing = null;
		}
		//setTimeout(this._scroller.resize, 0);
	}
	dispose(){
		this._orderedItems.dispose();
		this.myBindings.dispose();
	}
}