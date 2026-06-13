const LayoutOptions = {
	SingleItemPerRow:1,
	Grid:2,
};
LayoutOptions.getCssClass = (value)=>{
	switch(value){
		case LayoutOptions.SingleItemPerRow:
			return 'single-item-per-row';
		case LayoutOptions.Grid:
			return 'grid';
		default:
			return null;
	}
};
export default LayoutOptions;