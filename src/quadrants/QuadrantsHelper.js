const EARTHS_RADIUS_METERS = 6371000;
const HALF_EARTHS_CIRCUMFERENCE_METERS=EARTHS_RADIUS_METERS*Math.PI
export default class QuadrantsHelper{
	static getLatLngStepAtLevel(level){
		if(QuadrantsHelper._mapLevelToLatLngMetersStep){
			return QuadrantsHelper._mapLevelToLatLngMetersStep.get(level);
		}
		QuadrantsHelper._mapLevelToLatLngMetersStep = new Map();
		let latStep =90;
		let lngStep = 180;
		let metersStep = HALF_EARTHS_CIRCUMFERENCE_METERS;
		for(var i=0; i<25; i++){
			QuadrantsHelper._mapLevelToLatLngMetersStep.set(i, [latStep, lngStep, metersStep]);
			latStep/=2;
			lngStep/=2;
			metersStep/=2;
		}
		return QuadrantsHelper._mapLevelToLatLngMetersStep.get(level);
	}
	static getQuadrantsForRegions({centerLat, centerLng, latRange, lngRange, nQuadrantsEachDirection}){
		const atLevel = QuadrantsHelper.getLevelWithLatStepSmallerThan(latRange/nQuadrantsEachDirection);
		let [latStep, lngStep, metersStep]= QuadrantsHelper.getLatLngStepAtLevel(atLevel);
		//metersStep*=0.999;`
		const nLatSteps = Math.ceil(latRange/latStep)+1;
		const nLngSteps = Math.ceil(lngRange/lngStep)+1;
		const startLat = centerLat-(latRange/2);
		const startLng = centerLng -(lngRange/2);
		const mapQuadrantToLatLng = new Map();
		let lat = startLat;
		for(var y=0; y<nLatSteps; y++){
			let lng = startLng;
			for(var x=0; x<nLngSteps; x++){
				const quadrantLatLngPair = QuadrantsHelper.getQuadrantLatLngAtLevel({lat, lng, atLevel});
				const {quadrant} = quadrantLatLngPair;
				if(!mapQuadrantToLatLng.has(quadrant)){
					mapQuadrantToLatLng.set(quadrant, quadrantLatLngPair);
				}
				lng +=lngStep;
			}
			lat+=latStep;
		}
		return {mapQuadrantToLatLng, level:atLevel};
	}
	/*
	static getQuadrantsForRegions({latLngArr, widthHeightMeters, nQuadrantsSmallestDimension}){
		const smallestDimensionM = widthHeightMeters[0]>widthHeightMeters[1]?widthHeightMeters[1]:widthHeightMeters[0];
		const atLevel = QuadrantsHelper.getQuadrantLevelSmallEnoughQuadrantsToFit(smallestDimensionM/nQuadrantsSmallestDimension);
		let [latStep, lngStep, metersStep]= QuadrantsHelper.getLatLngStepAtLevel(atLevel);
		//metersStep*=0.999;
		const nX = Math.ceil(widthHeightMeters[0]/metersStep);
		const nY = Math.ceil(widthHeightMeters[1]/metersStep);
		const startLat = latLngArr[0]-((nY)*latStep/2);
		const startLng = latLngArr[1] -((nX)*lngStep/2);
		const quadrants = new Set();
		let lat = startLat;
		for(var y=0; y<nY; y++){
			let lng = startLng;
			for(var x=0; x<nX; x++){
				const quadrant = QuadrantsHelper.getQuadrantAtLevel({lat, lng, atLevel});
				if(!quadrants.has(quadrant))
					quadrants.add(quadrant);
				lng +=lngStep;
			}
			lat+=latStep;
		}
		return {quadrants:Array.from(quadrants), level:atLevel};
	}
	*/
	static getLevelWithLatStepSmallerThan(latStepToFitIn){
		let latStep =90;
		let level = 0;
		while(latStep>latStepToFitIn){
			latStep/=2;
			level++;
		}
		return level;
	}
	static getQuadrantLatLngAtLevel({lat, lng, atLevel})
	{
		const vars = { latFrom:90, latTo:-90, lngFrom:-180, lngTo:180, lastQuadN:0, lat, lng};
		let level = 0;
		while (level <= atLevel)
		{
			QuadrantsHelper.quarter(vars);
			level++;
		}
		return {
			quadrant:vars.lastQuadN,
			lat:vars.latFrom + ((vars.latTo - vars.latFrom)/2), 
			lng:vars.lngFrom + ((vars.lngTo - vars.lngFrom)/2),
			latFrom:vars.latFrom,
			latTo:vars.latTo,
			lngFrom:vars.lngFrom,
			lngTo:vars.lngTo
		};
	}
	
	static quarter(params) {
		const { latFrom, latTo, lngFrom, lngTo, lastQuadN, lat, lng}=params;
		const midLat = (latTo + latFrom) / 2;
		const midLng = (lngTo + lngFrom) / 2;
		let bit0;
		let bit1;
		/*We go north to south, West to East.
		 * [   0  ]  [  1   ] 
		 * [ 2    ] [ 3    ]
		 * 
		 * */
		if (lng < midLng)
		{
			bit1 = 0;
			params.lngTo = midLng;
		}
		else
		{
			bit1 = 1;
			params.lngFrom = midLng;
		}
		if (lat > midLat)
		{
			bit0 = 0;
			params.latTo = midLat;
		}
		else
		{
			bit0 = 1;
			params.latFrom = midLat;
		}
		params.lastQuadN = (lastQuadN * 4) + (2 * bit0) + bit1;
	}
}